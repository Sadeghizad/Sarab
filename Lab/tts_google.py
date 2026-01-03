from google.genai import types, Client
import wave

def wave_file(filename, pcm, channels=1, rate=24000, sample_width=2):
    with wave.open(filename, "wb") as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(sample_width)
        wf.setframerate(rate)
        wf.writeframes(pcm)

client = Client(
    api_key="sk-cCUo2taUSegpccrCDHHHEM2ms8OAU25ZlhGCib0156aO5ak4",
    http_options=types.HttpOptions(
        base_url="https://api.gapgpt.app"   # ✅ NO /v1
    )
)

narration = """
با لحن عمیق، آرام و سینمایی بخوان.

اینجا...
قطعه فقط فلز نیست.

تاریخه.
انتخابه.

و هنوز هم...
تویوتا رو زنده نگه می‌داره.

قطعهٔ اصل،
برای آن‌هایی که فرقش رو می‌فهمن.
"""

response = client.models.generate_content(
    model="gemini-2.5-flash-preview-tts",
    contents=narration,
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

audio = response.candidates[0].content.parts[0].inline_data.data
wave_file("toyota_narration.wav", audio)

print("✅ Done")
