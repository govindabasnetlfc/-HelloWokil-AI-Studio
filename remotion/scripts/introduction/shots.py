"""Stills from the recordings for the panels in the opening and the closing (public/introduction/shots)."""
import subprocess, os
S = {"najir": ("najir", 276), "niti": ("nitians", 4), "draft": ("draftwrite", 80), "case": ("cases", 112), "today": ("closing", 4), "company": ("company", 150), "law": ("law", 150), "notes": ("notes", 150), "tools": ("tools", 100), "judgment": ("najir", 330), "sources": ("nitians", 125)}
os.makedirs("public/introduction/shots", exist_ok=True)
P = [subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-ss", f"{f/30:.4f}", "-i", f"public/introduction/clips/{c}.mp4", "-frames:v", "1", "-vf", "scale=2400:1350:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_range=pc", "-q:v", "2", f"public/introduction/shots/{n}.jpg"]) for n, (c, f) in S.items()]
[p.wait() for p in P]
