"""Publish the updated film, player, and galaxy-passage clip to GitHub."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import shutil, subprocess, os

src = Path.cwd()
repo = src/'frames/code-journey-publish'
site = src/'whale-site'
os.environ.update(GIT_TERMINAL_PROMPT='0', GCM_INTERACTIVE='never')

sources = ('film.py check.py reef.py make_web.py mobile_web.py make_excerpt.py '
           'web_cover.py common.glsl finish.frag particles.frag particles.vert '
           'quad.vert whale.frag whale.vert world.frag score.js score.wav '
           'README.md requirements.txt templates/home.html templates/phone.html '
           'frames/package_site.py frames/publish_update.py').split()
pages = ['index.html', 'cover.jpg', 'film.mp4', 'galaxy.mp4', 'm/index.html', 'm/lite.mp4']

def git(*args):
    return subprocess.check_output(
        ['git', '-C', str(repo), '-c', 'user.name=chenluer133552Fly',
         '-c', 'user.email=chenluer133552Fly@users.noreply.github.com', *args],
        text=True).strip()

def put(source, target):
    destination = repo/target
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, destination)

main_base = '5ca4651fcd743ea64576a884181dbed090d366f6'
pages_base = 'eb37d59f25b27ac877cbd44a6fd6e8bf71408fdd'
assert not git('status', '--porcelain')
assert git('rev-parse', 'HEAD') == main_base
assert git('rev-parse', '--verify', 'refs/remotes/origin/gh-pages') == pages_base
remote = git('ls-remote', '--heads', 'origin', 'refs/heads/main', 'refs/heads/gh-pages')
assert f'{main_base}\trefs/heads/main' in remote
assert f'{pages_base}\trefs/heads/gh-pages' in remote

for name in sources:
    assert Path(name).is_file()
    put(src/name, name)
git('add', '--', *sources)
print(git('commit', '-m', 'Add whale close-ups and a galaxy-passage clip'))

with ZipFile('鲸跃星河-源码.zip', 'w', ZIP_DEFLATED) as archive:
    for name in sources:
        archive.write(name)

git('switch', '-c', 'gh-pages', 'origin/gh-pages')
for name in pages:
    put(site/name, name)
git('add', '--', *pages)
print(git('commit', '-m', 'Update the film and add a galaxy-passage clip'))
git('switch', 'main')

print(git('push', '--atomic', 'origin', 'main', 'gh-pages'))
print(git('ls-remote', '--heads', 'origin', 'refs/heads/main', 'refs/heads/gh-pages'))
