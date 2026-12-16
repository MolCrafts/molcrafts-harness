"""Pass a host stop event and molab's answer through unchanged."""

import os
import sys

if __name__ == "__main__":
    if sys.argv[1:] != ["stop"]:
        sys.exit("expected stop")
    try:
        os.execvp("molab", ["molab", "check", "hook"])
    except FileNotFoundError:
        pass
