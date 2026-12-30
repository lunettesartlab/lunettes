#!/usr/bin/env python3
"""Make one episode with GoMotion's drawn-character model.

  make.py quote  <script.txt>
  make.py order  <script.txt> <slug> "<title>"
  make.py status <order id>

The network adds the GoMotion key. Never put a key here.
"""
import json, os, subprocess, sys

API = 'https://gomotionai.com/v1'
HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = 'rigel'   # Fixed for the whole series. Do not change.
MAX_CREDITS = 100


def call(path, body=None, key=None):
    cmd = ['curl', '-sS', '-m', '60', API + path]
    if body is not None:
        cmd += ['-X', 'POST', '-H', 'Content-Type: application/json', '-d', json.dumps(body)]
    if key:
        cmd += ['-H', 'Idempotency-Key: ' + key]
    return json.loads(subprocess.run(cmd, capture_output=True, text=True, check=True).stdout)


def upload(name):
    path = os.path.join(HERE, 'character', name)
    u = call('/shorts/uploads', {'kind': 'image', 'filename': name, 'size': os.path.getsize(path)})
    subprocess.run(['curl', '-sSf', '-m', '90', '-T', path, u['put_url']], check=True, capture_output=True)
    return call('/shorts/uploads/' + u['id'] + '/complete', {})['file']


def order_body(script):
    return dict(model='stickman-long', script=open(script).read().strip(), style='own',
                style_image=upload('style.jpg'), character_image=upload('nut-optician.jpg'),
                voice=VOICE, quality='standard', language='en', pacing='medium',
                options={'camera_moves': True})


step = sys.argv[1]
if step == 'quote':
    r = call('/model_videos/quote', order_body(sys.argv[2]))
elif step == 'order':
    # The same slug never charges twice within a day, so upload results are kept for a retry.
    slug = sys.argv[3]
    saved = os.path.join(os.environ.get('WORK', '/tmp'), slug + '.json')
    if os.path.exists(saved):
        body = json.load(open(saved))
    else:
        body = dict(order_body(sys.argv[2]), title=sys.argv[4], external_id=slug, max_cost_credits=MAX_CREDITS)
        json.dump(body, open(saved, 'w'))
    r = call('/model_videos', body, 'episode-' + slug)
else:
    r = call('/model_videos/' + sys.argv[2])
print(json.dumps(r, indent=1, ensure_ascii=False))
