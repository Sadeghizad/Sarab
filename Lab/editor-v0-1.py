import os
from moviepy.editor import VideoFileClip, AudioFileClip, concatenate_videoclips, CompositeAudioClip
from moviepy.audio.fx.all import audio_loop

# --- CONFIGURATION ---
VIDEO_FILES = ["1.mp4", "2.mp4", "3.mp4"]
NARRATION_FILE = "narration.wav"
MUSIC_FILE = "music.mp3"
OUTPUT_FILE = "final_mix.mp4"

# Volume controls (0.0 to 1.0)
MUSIC_VOLUME = 0.3  # Background music (30% volume)
VOICE_VOLUME = 1.0  # Narration (100% volume)

def main():
    print("--- 🎬 Starting Studio Mix ---")

    # 1. CHECK FILES
    required_files = VIDEO_FILES + [NARRATION_FILE, MUSIC_FILE]
    for f in required_files:
        if not os.path.exists(f):
            print(f"❌ Error: File not found: {f}")
            return

    # 2. LOAD AND COMBINE VIDEOS
    print("🎞️ Loading and concatenating videos...")
    video_clips = [VideoFileClip(f) for f in VIDEO_FILES]

    final_video = concatenate_videoclips(video_clips, method="compose")
    total_duration = final_video.duration
    print(f"⏱️ Total Video Duration: {total_duration:.2f} seconds")

    # 3. PREPARE AUDIO LAYERS
    audio_layers = []

    print("🗣️ Processing Narration...")
    narration = AudioFileClip(NARRATION_FILE).volumex(VOICE_VOLUME)
    if narration.duration > total_duration:
        print(f"✂️ Cutting narration from {narration.duration:.2f}s to {total_duration:.2f}s")
        narration = narration.subclip(0, total_duration)
    audio_layers.append(narration)

    print("🎵 Processing Background Music...")
    music = AudioFileClip(MUSIC_FILE).volumex(MUSIC_VOLUME)
    if music.duration < total_duration:
        print("🔁 Looping music to fit video length...")
        music = audio_loop(music, duration=total_duration)
    else:
        print("✂️ Cutting music to fit video length...")
        music = music.subclip(0, total_duration)
    audio_layers.append(music)

    print("🎚️ Mixing Audio Layers (Voice + Music)...")
    final_audio = CompositeAudioClip(audio_layers)

    final_video.audio = final_audio

    print(f"💾 Rendering to {OUTPUT_FILE}...")
    final_video.write_videofile(
        OUTPUT_FILE,
        codec="libx264",
        audio_codec="aac",
        fps=24,
        logger="bar"
    )

    print("✅ DONE! Video created successfully.")

if __name__ == "__main__":
    main()
