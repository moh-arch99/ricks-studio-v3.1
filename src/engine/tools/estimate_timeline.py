"""python estimate_timeline.py script.txt timeline.ts [syllables_per_second]"""
import sys
from timeline import draft
if __name__ == '__main__':
    draft(sys.argv[1],sys.argv[2],float(sys.argv[3]) if len(sys.argv)>3 else 5.6)
