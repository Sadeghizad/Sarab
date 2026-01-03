import requests
import json
import time

# --- CONFIGURATION ---
API_KEY = "2e9521feb8aff5e5e34fcf0c6daaf6d1"
BASE_URL = "https://api.kie.ai/api/v1/jobs/recordInfo"

# The two task IDs you successfully created before running out of credits
TASKS = {
    "Video 1": "ea6706d9bc2ddb62a1c0f23eb896d987",
    "Video 2": "920997e76adca26e4aac489cd4968081"
}

HEADERS = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

def get_video_status(task_name, task_id):
    print(f"--- Checking {task_name} ({task_id}) ---")
    
    try:
        # The docs explicitly say to use ?taskId=...
        response = requests.get(f"{BASE_URL}?taskId={task_id}", headers=HEADERS)
        
        if response.status_code != 200:
            print(f"Error {response.status_code}: {response.text}")
            return

        data = response.json()
        task_data = data.get("data", {})
        state = task_data.get("state")
        
        print(f"State: {state}")

        if state == "success":
            # CRITICAL: The docs say 'resultJson' is a STRING that must be parsed
            result_str = task_data.get("resultJson")
            if result_str:
                try:
                    # Parse the inner JSON string
                    result_obj = json.loads(result_str)
                    urls = result_obj.get("resultUrls", [])
                    if urls:
                        print(f"✅ DOWNLOAD LINK: {urls[0]}")
                    else:
                        print("⚠️ Success reported, but no URLs found in resultJson.")
                except json.JSONDecodeError:
                    print(f"❌ Failed to parse resultJson string: {result_str}")
            else:
                print("⚠️ Success reported, but resultJson is empty.")
                
        elif state == "fail":
            print(f"❌ FAILED: {task_data.get('failMsg')}")
            
        else:
            print(f"⏳ Still processing (Status: {state})...")

    except Exception as e:
        print(f"❌ Exception: {e}")
    print("-" * 30)

def main():
    for name, task_id in TASKS.items():
        get_video_status(name, task_id)

if __name__ == "__main__":
    main()
