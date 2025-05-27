
import random
import sys

def get_magic_word():
    words = [
        "Serendipity",
        "Ephemeral",
        "Luminous",
        "Quixotic",
        "Mellifluous",
        "Halcyon",
        "Ethereal",
        "Resplendent",
        "Ineffable",
        "Petrichor",
        "Enchant",
        "Wonder",
        "Sparkle",
        "Dream",
        "Mystery"
    ]
    return random.choice(words)

if __name__ == "__main__":
    try:
        magic_word = get_magic_word()
        print(magic_word) # Output to stdout
        sys.exit(0)
    except Exception as e:
        print(f"Error in Python script: {e}", file=sys.stderr)
        sys.exit(1)
