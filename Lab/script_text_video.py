
import requests
import time
import json
import sys

# --- CONFIGURATION ---
API_KEY = "2e9521feb8aff5e5e34fcf0c6daaf6d1"
SUBMIT_URL = "https://api.kie.ai/api/v1/jobs/createTask"
QUERY_URL = "https://api.kie.ai/api/v1/jobs/detail"

HEADERS = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

# --- INPUT PROMPTS ---
input_data = [
    "Aged, dimly lit classic garage at dusk, golden light slipping through dusty windows with floating dust particles and a still, oil-scented atmosphere; low-angle dolly shot beginning outside the garage door, peering inward from behind a rusted Toyota badge on a weathered car, 50mm prime lens, shallow depth of field as the camera glides forward into the space; warm fading sunlight blended with subtle tungsten lamps casts soft amber glows and textured shadows, color graded toward warm sepia with restrained steel-blue highlights; the camera glides into intimate close-ups of vintage Toyota components—fenders, engine parts, worn steering wheels—arranged with care, each surface rendered in tactile detail; tone of curiosity, nostalgia, reverence and discovery, tactile texture, filmic grain, cinematic polish.",
    "Inside the garage's heart—a tidy, organized showroom adjoining the work area with display shelves of authentic old Toyota parts and subtle signs of modern upkeep, mid‑morning skylight daylight filtering softly through overhead panes; eye‑level steady tracking shot moving horizontally along a row of parts, 85mm medium telephoto lens isolating visual interest and compressing the background as the camera glides; soft diffused skylight combined with warm ambient interior light produces balanced contrast that accentuates texture in natural steel grays, rich wood browns and muted reds; the frame reveals stamped branding on components and resolves on a revitalized polished engine block resting on a custom stand, conveying authenticity, expertise and quiet pride, tactile surface detail, filmic grain, cinematic polish.",
    "Workshop bench with a classic Toyota door mounted on a restoration rig in a clean, focused workspace; macro close-up as the camera performs a slow, deliberate push-in on the mechanic’s hands and tools, resolving fine mechanical detail and tactile metal surfaces; directional side softbox lighting sculpts metallic textures and casts nuanced shadows of the hands, cool tones emphasize precision and professionalism; the moment captures precise manual work—dismantling, cleaning, fitting components, bolts tightened and tools clicking—conveying mastery, reliability and passion; high-detail tactile rendering, filmic grain, cinematic polish."
]

def submit_job(prompt):
    """Submits the job with the OFFICIAL payload structure."""
    
    # EXACT STRUCTURE FROM YOUR EXAMPLE
    payload = {
        "model": "sora-2-text-to-video",
        "input": {
            "prompt": prompt,
            "aspect_ratio": "landscape", # "16:9" might be invalid if they want "landscape"
            "remove_watermark": True,
            # "n_frames": "10" # Optional: add if you want to control duration
        }
    }

    try:
        print(f"[*] Submitting prompt: {prompt[:30]}...")
        response = requests.post(SUBMIT_URL, headers=HEADERS, json=payload)
        
        # Debugging: Print everything if it fails
        if response.status_code != 200:
            print(f"[-] HTTP Error: {response.status_code}")
            print(f"[-] Raw Response: {response.text}")
            return None

        data = response.json()
        
        # Check if the API returned a logic error (non-zero code)
        if data.get("code") != 200 and data.get("code") != 0:
            print(f"[-] API Error: {data.get('msg')}")
            print(f"[-] Data Dump: {data}")
            return None
            
        return data

    except Exception as e:
        print(f"[-] Submission Exception: {e}")
        return None

def poll_job(task_id):
    """Polls the job status until completion."""
    url = f"{QUERY_URL}?id={task_id}"
    print(f"[*] Polling Task ID: {task_id}")

    # Sora generation is slow. Poll for up to 10 minutes.
    for i in range(60): 
        try:
            response = requests.get(url, headers=HEADERS)
            if response.status_code != 200:
                print(f"[-] Poll HTTP Error: {response.status_code}")
                time.sleep(10)
                continue

            res_json = response.json()
            data_block = res_json.get("data", {})
            
            # KIE status usually inside data block, but check top level too
            status = data_block.get("status") or res_json.get("status")
            
            # Status normalization (APIs vary greatly here)
            if status in [1, "1", "completed", "SUCCEEDED", "success"]:
                # Success! Extract URL
                video_url = (
                    data_block.get("output", {}).get("url") or 
                    data_block.get("url") or
                    data_block.get("resultUrl")
                )
                return video_url
            
            elif status in [-1, "failed", "FAILED", "error"]:
                print(f"[-] Job Failed: {data_block.get('error') or res_json.get('msg')}")
                return None
            
            # If status is 0, "queued", "running", "pending"
            print(f"    ...status: {status} (Attempt {i+1}/60)")
            time.sleep(10)

        except Exception as e:
            print(f"[-] Polling Exception: {e}")
            time.sleep(10)

    print("[-] Timeout waiting for video.")
    return None

def main():
    if "*********" in API_KEY:
        print("ERROR: You must replace the API_KEY with your full real key.")
        return

    print("--- KIE AI Sora Generator (OFFICIAL SCHEMA) ---")
    
    results = []

    for i, prompt in enumerate(input_data):
        print(f"\n--- PROCESSING VIDEO {i+1}/{len(input_data)} ---")
        
        # 1. Submit
        response_json = submit_job(prompt)
        
        if not response_json:
            print("[-] Skipping due to submission failure.")
            continue

        # 2. Extract Task ID
        # KIE standard response: {"code": 200, "data": {"id": "..."}}
        task_data = response_json.get("data")
        task_id = None
        
        if isinstance(task_data, dict):
            task_id = task_data.get("id") or task_data.get("task_id")
        elif isinstance(task_data, str):
            task_id = task_data
        
        if not task_id:
             # Fallback if ID is at top level
            task_id = response_json.get("id")

        if not task_id:
            print(f"[-] Could not find Task ID in response: {json.dumps(response_json)}")
            continue

        # 3. Poll
        video_url = poll_job(task_id)
        
        if video_url:
            print(f"[!!!] VIDEO GENERATED: {video_url}")
            results.append(video_url)
        else:
            print("[-] Failed to generate video.")

    print("\n--- FINAL SUMMARY ---")
    for idx, link in enumerate(results):
        print(f"Video {idx+1}: {link}")

if __name__ == "__main__":
    main()
