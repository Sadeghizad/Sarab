import os

def print_folder_structure(folder_path, indent=0):
    """
    Recursively prints the folder structure of the given folder path.
    """
    if not os.path.exists(folder_path):
        print("Folder does not exist.")
        return

    for item in os.listdir(folder_path):
        item_path = os.path.join(folder_path, item)
        print("  " * indent + "|-- " + item)
        if os.path.isdir(item_path):
            print_folder_structure(item_path, indent + 1)

# Example usage:
folder_to_scan = r"./src"  # Replace with your folder path
print_folder_structure(folder_to_scan)
