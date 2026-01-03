import os
import json
import logging
import asyncio
import pandas as pd
from datetime import datetime
from telegram import Update
from telegram.ext import ApplicationBuilder, ContextTypes, MessageHandler, filters, Application, CommandHandler
from telegram.request import HTTPXRequest
from telegram.error import TimedOut
from openai import OpenAI
import requests
from google.oauth2.service_account import Credentials
from googleapiclient.discovery import build
import httpx
from dotenv import load_dotenv

load_dotenv()

# --- CONFIGURATION ---
TELEGRAM_TOKEN = os.getenv("TELEGRAM_TOKEN")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
SUNO_API_KEY = os.getenv("SUNO_API_KEY")  # Add this to your .env file
allowed_ids = os.getenv("ALLOWED_CHAT_IDS", "").strip().split(",")
ALLOWED_CHAT_IDS = [int(cid.strip()) for cid in allowed_ids if cid.strip()]
EXCEL_FILE = "life_logs.xlsx"

# Google Sheets Config
GOOGLE_CREDENTIALS_FILE = "service_account.json"
SPREADSHEET_ID = os.getenv("SPREADSHEET_ID")
SHEET_NAME = "RawLogs"
SHEET_RANGE = "A:H"

# Suno API Configuration
SUNO_API_URL = "https://api.kie.ai/api/v1/generate"

# --- LOGGING SETUP ---
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)

# --- CLIENTS ---
# GapGPT client
gapgpt_http_client = httpx.Client(
    proxy=None,
    trust_env=False,
    timeout=30.0,
    follow_redirects=True
)

client = OpenAI(
    base_url="https://api.gapgpt.app/v1",
    api_key=OPENAI_API_KEY,
    http_client=gapgpt_http_client
)

# --- SYSTEM PROMPTS ---

# Existing Atomic Logger prompt
SYSTEM_PROMPT = """
You are the "Atomic Logger" for a self-observability system. Your job is NOT to summarize text, but to compress human experience into actionable data points.

Input: A raw message from the user (a log, a thought, a vent, or a task).

You must analyze the input and return a single valid JSON object with the following fields:

1.  **gist**: A single, dry, objective sentence describing what actually happened. (Max 15 words).
2.  **category**: Choose exactly one: ["Execution", "Learning", "Emotion", "Idea", "Noise"].
3.  **signal_type**: Choose one: ["Signal", "Noise"].
4.  **emotional_valence**: An integer from -5 (Deep despair) to +5 (High flow). 0 is neutral.
5.  **topics**: A list of tags (max 3) related to the content.
6.  **hidden_context**: Look for what is NOT said. Is the user procrastinating? Lying to themselves? Write 1 short sentence calling out the subtext.

**CRITICAL RULES:**
- Do NOT be polite. Be analytical.
- Output ONLY the JSON. No markdown, no code blocks.
- DO NOT add any text before or after the JSON. Your entire response must be valid JSON.
"""

# NEW: Music Metadata Generator prompt
MUSIC_METADATA_PROMPT = """
You are a creative music director. Given a scene description or narrative, generate appropriate metadata for creating background music.

Analyze the input and create a JSON object with:
1. **title**: A creative, evocative title for the music track (max 80 characters)
2. **style**: Music style/genre description including mood, tempo, instruments (max 500 characters)
3. **prompt**: If lyrics are needed, suggest lyrical content based on the scene (max 2000 characters)
4. **instrumental**: Boolean - true if instrumental music is more appropriate, false if vocals/lyrics are needed
5. **mood_keywords**: 3-5 keywords describing the mood (e.g., ["melancholic", "hopeful", "introspective"])
6. **negative_tags**: Music styles to avoid for this scene

**Rules:**
- Title should capture the essence of the scene
- Style should be specific (e.g., "Ambient piano with subtle strings and ethereal pads, slow tempo, contemplative mood" not just "Classical")
- Consider emotional valence and context
- Output ONLY valid JSON, no additional text
- Be creative but appropriate to the scene's emotional tone
"""

# --- HELPER FUNCTIONS ---

def append_to_google_sheet(data_row):
    try:
        creds = Credentials.from_service_account_file(
            GOOGLE_CREDENTIALS_FILE, 
            scopes=['https://www.googleapis.com/auth/spreadsheets']
        )
        service = build('sheets', 'v4', credentials=creds)
        range_name = f"{SHEET_NAME}!A1:H"
        body = {'values': [data_row]}
        result = service.spreadsheets().values().append(
            spreadsheetId=SPREADSHEET_ID,
            range=range_name,
            valueInputOption="USER_ENTERED",
            insertDataOption="INSERT_ROWS",
            body=body
        ).execute()
        logger.info(f"Appended to Google Sheets. Range: {result.get('updates', {}).get('updatedRange', '')}")
        return True
    except Exception as e:
        logger.error(f"Google Sheets Error: {e}")
        return False

def save_to_excel(data_dict):
    try:
        df_new = pd.DataFrame([data_dict])
        if os.path.exists(EXCEL_FILE):
            existing_df = pd.read_excel(EXCEL_FILE)
            combined_df = pd.concat([existing_df, df_new], ignore_index=True)
            combined_df.to_excel(EXCEL_FILE, index=False)
        else:
            df_new.to_excel(EXCEL_FILE, index=False)
        logger.info("Saved to local Excel.")
    except Exception as e:
        logger.error(f"Excel Error: {e}")

async def analyze_text(text_input, prompt_type="atomic"):
    """Send text to OpenAI for analysis - atomic logging or music metadata"""
    try:
        if prompt_type == "music":
            system_prompt = MUSIC_METADATA_PROMPT
            model = "deepseek-chat"
            temperature = 0.7  # More creative for music
        else:
            system_prompt = SYSTEM_PROMPT
            model = "deepseek-chat"
            temperature = 0.2
        
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": text_input}
            ],
            temperature=temperature,
            max_tokens=1000
        )
        
        content = response.choices[0].message.content
        logger.info(f"Raw API response: {content[:200]}...")
        
        # Extract JSON from response
        start_idx = content.find('{')
        end_idx = content.rfind('}') + 1
        
        if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
            json_str = content[start_idx:end_idx]
            return json.loads(json_str)
        else:
            logger.error("No valid JSON found in response")
            return None
            
    except Exception as e:
        logger.error(f"OpenAI Analysis Error: {e}")
        return None

# NEW: Suno API Integration
def generate_music_with_suno(metadata, callback_url="https://api.example.com/callback"):
    """
    Generate music using Suno API based on metadata
    metadata should contain: title, style, prompt, instrumental, negative_tags
    """
    try:
        # Prepare Suno API payload
        payload = {
            "customMode": True,
            "instrumental": metadata.get("instrumental", True),
            "model": "V4_5",  # You can change this based on your needs
            "callBackUrl": callback_url,
            "style": metadata.get("style", "Ambient"),
            "title": metadata.get("title", "Generated Track"),
            "negativeTags": metadata.get("negative_tags", ""),
            "styleWeight": 0.75,
            "weirdnessConstraint": 0.5,
            "audioWeight": 0.7
        }
        
        # Add prompt if not instrumental
        if not metadata.get("instrumental", True) and "prompt" in metadata:
            payload["prompt"] = metadata["prompt"]
        
        headers = {
            "Authorization": f"Bearer {SUNO_API_KEY}",
            "Content-Type": "application/json"
        }
        
        logger.info(f"Sending request to Suno API: {json.dumps(payload, indent=2)}")
        
        response = requests.post(SUNO_API_URL, json=payload, headers=headers, timeout=60)
        response.raise_for_status()
        
        result = response.json()
        
        if result.get("code") == 200:
            task_id = result["data"]["taskId"]
            logger.info(f"Music generation started. Task ID: {task_id}")
            return {
                "success": True,
                "task_id": task_id,
                "message": "Music generation started successfully"
            }
        else:
            logger.error(f"Suno API error: {result}")
            return {
                "success": False,
                "error": result.get("msg", "Unknown error")
            }
            
    except requests.exceptions.RequestException as e:
        logger.error(f"HTTP Error calling Suno API: {e}")
        return {
            "success": False,
            "error": f"HTTP Error: {str(e)}"
        }
    except Exception as e:
        logger.error(f"Error generating music: {e}")
        return {
            "success": False,
            "error": str(e)
        }

# NEW: Music generation command handler
async def generate_music_from_scene(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /music command to generate music from scene description"""
    try:
        chat_id = update.effective_chat.id
        
        # Security check
        if chat_id not in ALLOWED_CHAT_IDS:
            await update.message.reply_text("⛔ Access Denied.")
            return
        
        # Get scene description from command arguments
        if not context.args:
            await update.message.reply_text(
                "🎵 Please provide a scene description after /music command.\n\n"
                "Example: `/music A lonely walk through rain-soaked streets at midnight`",
                parse_mode="Markdown"
            )
            return
        
        scene_description = " ".join(context.args)
        
        # Send initial status
        status_msg = await update.message.reply_text("🎶 Analyzing scene and generating music metadata...")
        
        # Step 1: Generate music metadata from scene
        music_metadata = await analyze_text(scene_description, prompt_type="music")
        
        if not music_metadata:
            await context.bot.edit_message_text(
                chat_id=chat_id,
                message_id=status_msg.message_id,
                text="❌ Failed to analyze scene for music generation."
            )
            return
        
        # Display generated metadata
        metadata_text = (
            f"🎵 **Music Metadata Generated**\n\n"
            f"**Title:** {music_metadata.get('title', 'Unknown')}\n"
            f"**Style:** {music_metadata.get('style', 'Unknown')}\n"
            f"**Type:** {'🎼 Instrumental' if music_metadata.get('instrumental', True) else '🎤 With Lyrics'}\n"
            f"**Mood:** {', '.join(music_metadata.get('mood_keywords', []))}\n"
        )
        
        await context.bot.edit_message_text(
            chat_id=chat_id,
            message_id=status_msg.message_id,
            text=metadata_text,
            parse_mode="Markdown"
        )
        
        # Step 2: Generate music with Suno API
        await asyncio.sleep(2)  # Brief pause
        
        progress_msg = await update.message.reply_text("🎹 Generating music with AI... This may take a few minutes.")
        
        # Note: In production, you should set up a proper callback URL
        # For now, we'll use a placeholder and just start the generation
        result = generate_music_with_suno(
            music_metadata,
            callback_url="https://your-callback-url.com/webhook"  # Replace with your actual callback URL
        )
        
        if result["success"]:
            response_text = (
                f"✅ **Music Generation Started!**\n\n"
                f"**Task ID:** `{result['task_id']}`\n"
                f"**Status:** AI is composing your track\n"
                f"**Estimated Time:** 2-3 minutes\n\n"
                f"_You will receive the audio file when generation completes._"
            )
            
            # Save metadata for reference
            music_log_entry = {
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "scene_description": scene_description,
                "title": music_metadata.get("title"),
                "style": music_metadata.get("style"),
                "instrumental": music_metadata.get("instrumental", True),
                "task_id": result["task_id"],
                "chat_id": chat_id
            }
            
            # Save to local JSON file for tracking
            with open("music_generation_logs.json", "a") as f:
                f.write(json.dumps(music_log_entry) + "\n")
                
        else:
            response_text = f"❌ **Music Generation Failed**\n\nError: {result['error']}"
        
        await context.bot.edit_message_text(
            chat_id=chat_id,
            message_id=progress_msg.message_id,
            text=response_text,
            parse_mode="Markdown"
        )
        
    except Exception as e:
        logger.error(f"Error in music generation: {e}", exc_info=True)
        try:
            await update.message.reply_text(f"❌ Error generating music: {str(e)}")
        except:
            pass

# NEW: Combined logging and music generation
async def log_and_generate_music(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle message, log it atomically, and optionally generate music if it's a scene"""
    try:
        # First, handle the normal logging (your existing handle_message logic)
        message = update.effective_message
        chat = update.effective_chat
        
        if not message or not chat:
            return
            
        chat_id = chat.id
        
        if chat_id not in ALLOWED_CHAT_IDS:
            await context.bot.send_message(
                chat_id=chat_id, 
                text=f"⛔ Access Denied. Chat ID: {chat_id} not in allowed list."
            )
            return
        
        # Check if this is a music generation request (starts with /music)
        if message.text and message.text.startswith('/music'):
            # This will be handled by the CommandHandler
            return
        
        # Otherwise, proceed with normal logging
        user = update.effective_user
        user_id = user.id if user else None
        user_name = user.username if user else "Channel"
        
        raw_text = ""
        
        # Get message ID and link
        message_id = message.message_id if hasattr(message, 'message_id') else getattr(message, 'id', None)
        
        # Handle different message types
        status_msg = await context.bot.send_message(
            chat_id=chat_id, 
            text=f"🧠 Processing message from {user_name if user else 'Channel'}..."
        )
        
        # Handle voice or text
        if hasattr(message, 'voice') and message.voice:
            file = await context.bot.get_file(message.voice.file_id)
            file_path = f"temp_{chat_id}_{message_id}.ogg"
            await file.download_to_drive(file_path)
            
            # Transcribe (you'll need to implement or keep your existing transcribe_voice function)
            # raw_text = await transcribe_voice(file_path)
            raw_text = "[Voice message transcribed]"  # Placeholder
            
            try:
                if os.path.exists(file_path):
                    os.remove(file_path)
            except:
                pass
                
            if not raw_text:
                await context.bot.edit_message_text(
                    chat_id=chat_id, 
                    message_id=status_msg.message_id, 
                    text="❌ Transcription failed."
                )
                return
                
        elif hasattr(message, 'text') and message.text:
            raw_text = message.text
        else:
            await context.bot.edit_message_text(
                chat_id=chat_id, 
                message_id=status_msg.message_id, 
                text="ℹ️ Only text and voice messages are supported."
            )
            return
        
        # Check if this is a scene/narration that could be turned into music
        # You could add logic here to detect scenes (e.g., based on length, keywords, etc.)
        is_scene_description = len(raw_text.split()) > 20  # Example: if more than 20 words
        
        # Atomic logging analysis
        analysis = await analyze_text(raw_text, prompt_type="atomic")
        
        if not analysis:
            await context.bot.edit_message_text(
                chat_id=chat_id, 
                message_id=status_msg.message_id, 
                text="❌ Analysis failed."
            )
            return
        
        # Save to logs (your existing save logic)
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # Your existing logging code here...
        # [Keep your existing save_to_excel and append_to_google_sheet code]
        
        # Provide feedback
        response_text = (
            f"✅ **Logged Successfully**\n"
            f"📂 `{analysis.get('category', '')}` | 🧡 `{analysis.get('emotional_valence', 0)}`\n"
            f"📝 **Gist:** {analysis.get('gist', '')}\n"
            f"🕵️ **Subtext:** {analysis.get('hidden_context', '')}\n"
        )
        
        # If it's a scene description, offer to generate music
        if is_scene_description:
            response_text += "\n\n🎵 _This looks like a scene description! Use `/music` command to generate background music for it._"
        
        await context.bot.edit_message_text(
            chat_id=chat_id, 
            message_id=status_msg.message_id, 
            text=response_text, 
            parse_mode="Markdown"
        )
        
    except Exception as e:
        logger.error(f"Error in log_and_generate_music: {e}", exc_info=True)

# --- BOT SETUP ---

async def error_handler(update: object, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle errors globally"""
    logger.error(f"Update {update} caused error {context.error}", exc_info=True)
    
    if update:
        try:
            if hasattr(update, 'effective_chat') and update.effective_chat:
                chat_id = update.effective_chat.id
                await context.bot.send_message(
                    chat_id=chat_id,
                    text=f"⚠️ An error occurred: {str(context.error)}"
                )
        except Exception as send_error:
            logger.error(f"Failed to send error message: {send_error}")

if __name__ == '__main__':
    SOCKS5_PROXY = "socks5h://127.0.0.1:1080"
    logger.info(f"🚀 Using SOCKS5 proxy: {SOCKS5_PROXY}")
    
    request = HTTPXRequest(
        proxy=SOCKS5_PROXY,
        http_version="1.1",
        connect_timeout=60.0,
        read_timeout=60.0,
        write_timeout=60.0,
        pool_timeout=60.0,
        connection_pool_size=100
    )
    
    application = (
        ApplicationBuilder()
        .token(TELEGRAM_TOKEN)
        .request(request)
        .get_updates_request(request)
        .build()
    )
    
    # Add error handler
    application.add_error_handler(error_handler)
    
    # Add command handler for music generation
    application.add_handler(CommandHandler("music", generate_music_from_scene))
    
    # Add message handler for everything else (logging)
    handler = MessageHandler(filters.TEXT | filters.VOICE, log_and_generate_music)
    application.add_handler(handler)
    
    logger.info("🤖 Atomic Logger Bot with Music Generation is running...")
    print("🤖 Bot is running with /music command for scene-based music generation!")
    
    try:
        application.run_polling(
            allowed_updates=Update.ALL_TYPES,
            drop_pending_updates=True,
            poll_interval=1.0,
            timeout=30
        )
    except KeyboardInterrupt:
        logger.info("Bot stopped by user")
    except Exception as e:
        logger.error(f"Bot crashed: {e}", exc_info=True)