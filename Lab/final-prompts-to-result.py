import os
import time
import json
import base64
import wave
import requests
from google.genai import types, Client
from moviepy.editor import VideoFileClip, AudioFileClip, concatenate_videoclips, CompositeAudioClip
from moviepy.audio.fx.all import audio_loop

# --- CONFIGURATION ---
KIE_API_KEY = os.getenv("KIE_API_KEY", "YOUR_KIE_API_KEY_HERE")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "YOUR_GEMINI_API_KEY_HERE")

# KIE.ai Endpoints
KIE_SUBMIT_TASK = "https://api.kie.ai/api/v1/jobs/createTask"
KIE_GENERATE = "https://api.kie.ai/api/v1/generate"
KIE_QUERY_TASK = "https://api.kie.ai/api/v1/jobs/recordInfo"

# Google Endpoint
GEMINI_BASE_URL = "https://api.gapgpt.app"

# Output Filenames
OUTPUT_VIDEO = "final_output.mp4"
TEMP_DIR = "temp_assets"
os.makedirs(TEMP_DIR, exist_ok=True)

def assert_api_keys():
    missing = []
    if not KIE_API_KEY or "YOUR_" in KIE_API_KEY:
        missing.append("KIE_API_KEY")
    if not GEMINI_API_KEY or "YOUR_" in GEMINI_API_KEY:
        missing.append("GEMINI_API_KEY")
    if missing:
        raise RuntimeError(f"Set real API keys for: {', '.join(missing)}")

def download_file(url, filename):
    print(f"⬇️ Downloading: {filename}...")
    try:
        response = requests.get(url, stream=True, timeout=30)
        response.raise_for_status()
        filepath = os.path.join(TEMP_DIR, filename)
        with open(filepath, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
        return filepath
    except Exception as e:
        print(f"❌ Failed to download {url}: {e}")
        return None

class KieAI:
    def __init__(self, api_key):
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

    def submit_sora_video(self, prompt, index):
        payload = {
            "model": "sora-2-text-to-video",
            "input": {
                "prompt": prompt,
                "aspect_ratio": "landscape",
                "remove_watermark": True
            }
        }
        print(f"🚀 Submitting Video {index}...")
        try:
            resp = requests.post(KIE_SUBMIT_TASK, headers=self.headers, json=payload, timeout=30)
            resp.raise_for_status()
            data = resp.json()
            task_id = data.get("data", {}).get("id") or data.get("data", {}).get("task_id") or data.get("id")
            if task_id:
                return task_id
            print(f"❌ Video submission failed response: {data}")
            return None
        except Exception as e:
            print(f"❌ Video submission error: {e}")
            return None

    def submit_suno_music(self, prompt):
        payload = {
            "prompt": prompt,
            "customMode": True,
            "instrumental": True,
            "model": "V4",
            "style": prompt,
            "title": "Background Score",
            "callBackUrl": "https://api.example.com/callback",
            "negativeTags": "vocals, speech, noise",
            "styleWeight": 0.65,
            "weirdnessConstraint": 0.65,
            "audioWeight": 0.65
        }
        print("🎵 Submitting Music Task...")
        try:
            resp = requests.post(KIE_GENERATE, headers=self.headers, json=payload, timeout=30)
            resp.raise_for_status()
            data = resp.json()
            task_id = data.get("data", {}).get("taskId")
            if task_id:
                return task_id
            print(f"❌ Music submission failed response: {data}")
            return None
        except Exception as e:
            print(f"❌ Music submission error: {e}")
            return None

    def poll_task(self, task_id, task_type="Video"):
        print(f"⏳ Polling {task_type} ({task_id})...")
        for _ in range(60):
            try:
                resp = requests.get(f"{KIE_QUERY_TASK}?taskId={task_id}", headers=self.headers, timeout=30)
                if resp.status_code != 200:
                    time.sleep(10)
                    continue
                data = resp.json()
                task_data = data.get("data", {})
                state = task_data.get("state")

                if state == "success":
                    result_str = task_data.get("resultJson")
                    if result_str:
                        result_obj = json.loads(result_str)
                        urls = (
                            result_obj.get("resultUrls")
                            or result_obj.get("audio_url")
                            or result_obj.get("video_url")
                        )
                        if isinstance(urls, list) and urls:
                            return urls[0]
                        if isinstance(urls, str):
                            return urls
                        if "audio_url" in result_obj:
                            return result_obj["audio_url"]
                    print(f"⚠️ {task_type} success but no URL found yet.")
                elif state == "fail":
                    print(f"❌ {task_type} Failed: {task_data.get('failMsg')}")
                    return None

                time.sleep(10)
            except Exception as e:
                print(f"⚠️ Polling error: {e}")
                time.sleep(10)
        print(f"❌ Timeout waiting for {task_type}")
        return None

def generate_tts_gemini(text_prompt, output_filename="narration.wav"):
    print("🗣️ Generating TTS...")

    def write_wave(filename, pcm_bytes, channels=1, rate=24000, sample_width=2):
        with wave.open(filename, "wb") as wf:
            wf.setnchannels(channels)
            wf.setsampwidth(sample_width)
            wf.setframerate(rate)
            wf.writeframes(pcm_bytes)

    try:
        client = Client(
            api_key=GEMINI_API_KEY,
            http_options=types.HttpOptions(base_url=GEMINI_BASE_URL)
        )

        response = client.models.generate_content(
            model="gemini-2.5-flash-preview-tts",
            contents=text_prompt,
            config=types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(
                        prebuilt_voice_config=types.PrebuiltVoiceConfig(
                            voice_name="Kore"
                        )
                    )
                ),
            )
        )

        candidate = response.candidates[0]
        audio_part = candidate.content.parts[0]
        audio_b64 = audio_part.inline_data.data
        audio_bytes = base64.b64decode(audio_b64)

        filepath = os.path.join(TEMP_DIR, output_filename)
        write_wave(filepath, audio_bytes)
        return filepath
    except Exception as e:
        print(f"❌ TTS Generation Error: {e}")
        return None

def assemble_video(video_paths, tts_path, music_path):
    print("\n🎬 Starting Video Assembly...")

    clips = []
    for path in video_paths:
        if not path:
            continue
        try:
            clips.append(VideoFileClip(path))
        except Exception as e:
            print(f"❌ Error loading video {path}: {e}")
            return

    if not clips:
        print("❌ No videos to process.")
        return

    final_video = concatenate_videoclips(clips, method="compose")
    total_video_duration = final_video.duration
    print(f"⏱️ Total Video Duration: {total_video_duration:.2f}s")

    audio_tracks = []

    if tts_path and os.path.exists(tts_path):
        tts_clip = AudioFileClip(tts_path)
        if tts_clip.duration > total_video_duration:
            print("✂️ TTS is longer than video. Trimming TTS.")
            tts_clip = tts_clip.subclip(0, total_video_duration)
        audio_tracks.append(tts_clip)

    if music_path and os.path.exists(music_path):
        music_clip = AudioFileClip(music_path)
        if music_clip.duration < total_video_duration:
            music_clip = audio_loop(music_clip, duration=total_video_duration)
        else:
            music_clip = music_clip.subclip(0, total_video_duration)
        music_clip = music_clip.volumex(0.3)
        audio_tracks.append(music_clip)

    if audio_tracks:
        final_audio = CompositeAudioClip(audio_tracks)
        final_video.audio = final_audio

    print(f"💾 Rendering final video to {OUTPUT_VIDEO}...")
    final_video.write_videofile(
        OUTPUT_VIDEO,
        codec="libx264",
        audio_codec="aac",
        fps=24,
        logger="bar"
    )
    print("✅ DONE! Video Generated Successfully.")

def process_input(data):
    assert_api_keys()
    kie = KieAI(KIE_API_KEY)

    video_prompts = data.get("video_gen_prompts", [])
    music_prompt = data.get("music_gen_prompt")
    tts_prompt = data.get("tts_prompt")

    print("--- 🚀 STEP 1: SUBMITTING JOBS ---")
    video_tasks = []
    for i, prompt in enumerate(video_prompts):
        tid = kie.submit_sora_video(prompt, i + 1)
        if tid:
            video_tasks.append((i, tid))

    music_task_id = kie.submit_suno_music(music_prompt) if music_prompt else None

    print("\n--- 🗣️ STEP 2: GENERATING TTS ---")
    tts_file = generate_tts_gemini(tts_prompt) if tts_prompt else None

    print("\n--- ⏳ STEP 3: POLLING & DOWNLOADING ---")
    downloaded_videos = [None] * len(video_prompts)
    for index, task_id in video_tasks:
        url = kie.poll_task(task_id, task_type=f"Video {index + 1}")
        if url:
            filename = f"video_{index}.mp4"
            filepath = download_file(url, filename)
            downloaded_videos[index] = filepath

    downloaded_music = None
    if music_task_id:
        music_url = kie.poll_task(music_task_id, task_type="Music")
        if music_url:
            downloaded_music = download_file(music_url, "background_music.mp3")

    valid_videos = [v for v in downloaded_videos if v]
    if not valid_videos:
        print("❌ Critical Error: No videos were generated successfully.")
        return

    print("\n--- 🎬 STEP 4: EDITING ---")
    assemble_video(valid_videos, tts_file, downloaded_music)

if __name__ == "__main__":
    user_input = {
        "video_gen_prompts": [
            "Aged, dimly lit classic garage at dusk, golden light slipping through dusty windows...",
            "Inside the garage's heart—a tidy, organized showroom adjoining the work area...",
            "Workshop bench with a classic Toyota door mounted on a restoration rig..."
        ],
        "music_gen_prompt": "Cinematic ambient, nostalgic, mechanical textures, slow tempo, deep emotions",
        "tts_prompt": "This garage is not just a place of metal. It is a sanctuary of history. Every part tells a story."
    }
    process_input(user_input)
