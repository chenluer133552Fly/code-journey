"""Cut the galaxy passage into a short shareable 3:4 clip."""
from pathlib import Path
import os, shutil, subprocess, sys

sys.path.insert(0, os.environ.get('RENDERLIB', '.renderlib'))
import imageio_ffmpeg

START, END, FADE = 16.5, 30.0, 0.6
SRC = '鲸跃星河.mp4'
OUT = '鲸跃星河-穿越银河.mp4'
WEB = Path('whale-site')/'galaxy.mp4'
duration = END - START

ff = imageio_ffmpeg.get_ffmpeg_exe()
cmd = [ff, '-v', 'error', '-y', '-ss', str(START), '-i', SRC, '-t', str(duration),
       '-vf', f'fade=t=in:st=0:d={FADE},fade=t=out:st={duration-FADE}:d={FADE}',
       '-af', f'afade=t=in:st=0:d={FADE},afade=t=out:st={duration-FADE}:d={FADE}',
       '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
       '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
       '-metadata', 'title=鲸跃星河-穿越银河', OUT]
subprocess.run(cmd, check=True)

stream = imageio_ffmpeg.read_frames(OUT, pix_fmt='rgb24', output_params=['-vf', 'scale=90:120'])
info = next(stream)
count = sum(1 for _ in stream)
assert count == round(duration * 30) and info['source_size'] == (1080, 1440)
assert abs(info['duration'] - duration) < 0.02 and info['audio_codec'] == 'aac'

Path('whale-site').mkdir(exist_ok=True)
shutil.copyfile(OUT, WEB)
print(OUT, count, 'frames,', round(info['duration'], 2), 'seconds,', Path(OUT).stat().st_size, 'bytes')
