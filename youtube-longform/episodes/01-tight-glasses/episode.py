# TEXT: 말할 문장, P: 장면별 (그림, 시작 확대, 끝 확대, 그림이 바뀌는 문장 끝), LABEL: 화면 글자, FAST: 더 늦출 장면
TEXT={'01': "By three in the afternoon, you're rubbing the side of your head again. You take your glasses off, and there it is. A small, sore dent, just "
       'above your ear.',
 '02': 'Take them off, and it eases. Put them back on, and slowly, it returns.',
 '03': "So here's the strange part. If your glasses are this tight, why do they still slide down your nose?",
 '04': 'It feels backwards. Most of us think a tight frame is a secure frame. But the lens maker Zeiss says people often mistake that pressure for a '
       'good fit.',
 '05': 'Picture your head from above. It gets wider as you go back from your temples. When the arms press in too early, they sit on a slope. And '
       'that can push the whole frame forward.',
 '06': 'And forward means down. So you push them up, they slip again, and the squeeze never stops.',
 '07': "This is where it often gets worse. The glasses slip, so the arms get bent in even harder. Now there's more pressure, and they can still "
       'slip.',
 '08': 'Bending a frame by hand can also crack the acetate, or weaken a hinge. So that part is best left to the right tools.',
 '09': 'Can that pressure give you a headache? It can. Headache specialists describe a kind of pain caused by something pressing on the head. '
       'Goggles and helmets are the better known causes, but the idea is the same.',
 '10': "It's strongest where the pressure is, and it eases within an hour once that pressure is gone.",
 '11': "Here's a check you can do right now. Look straight into a mirror. Then slide one finger between each arm and your head, just in front of "
       'your ear.',
 '12': "If the arm digs in, or one side feels tighter than the other, the fit probably needs adjusting. It's a quick fit check. It doesn't replace "
       'an eye test.',
 '13': "And if it's only one side? Most faces are slightly uneven. One ear can sit a little higher, or further back. So a frame that's perfectly "
       'straight on the table can still press on one side of you.',
 '14': 'So what helps? First, the arms are opened, so they touch both sides lightly. Then each arm is shaped to your head, one side at a time.',
 '15': 'Now the frame rests along your head, instead of gripping it. The hold comes from three places working together. Your nose, the sides of your '
       'head, and behind your ears.',
 '16': 'Sometimes, though, the frame is simply too narrow. Adjusting can only do so much. Then a wider frame is usually the better answer.',
 '17': "One important thing. If head pain is new or severe, comes with a sore jaw or scalp, or continues without your glasses, that's not a fitting "
       'problem. See your GP or optometrist promptly. For sudden vision changes, eye pain, flashes, or new floaters, get urgent care.',
 '18': 'So, which side do yours press on? Left, right, or both? Tell us in the comments.',
 '19': "The full guide is linked below. We're Lunettes Art Lab, at 249 Riley Street, Surry Hills, in Sydney."}
P={'01': [('tight', (0.5, 0.5, 1.0), (0.36, 0.42, 1.12), 'again.'), ('n00', (0.5, 0.5, 1.0), (0.36, 0.42, 1.2), None)],
 '02': [('n01', (0.5, 0.5, 1.0), (0.45, 0.45, 1.08), 'eases.'), ('tight', (0.36, 0.42, 1.15), (0.5, 0.5, 1.0), None)],
 '03': [('short', (0.5, 0.5, 1.0), (0.5, 0.5, 1.06), None)],
 '04': [('n02', (0.5, 0.5, 1.0), (0.5, 0.5, 1.06), None)],
 '05': [('DIAG_SQUEEZE', None, None, None)],
 '06': [('short', (0.36, 0.45, 1.15), (0.32, 0.42, 1.35), None)],
 '07': [('bent', (0.5, 0.5, 1.0), (0.5, 0.55, 1.06), None)],
 '08': [('n03', (0.5, 0.5, 1.0), (0.58, 0.5, 1.25), None)],
 '09': [('n12', (0.5, 0.5, 1.0), (0.5, 0.5, 1.06), None)],
 '10': [('n01', (0.42, 0.42, 1.2), (0.5, 0.5, 1.0), None)],
 '11': [('n13', (0.5, 0.5, 1.0), (0.6, 0.48, 1.12), 'mirror.'), ('n04', (0.5, 0.5, 1.0), (0.54, 0.5, 1.06), None)],
 '12': [('n04', (0.66, 0.42, 1.2), (0.7, 0.42, 1.4), None)],
 '13': [('n06', (0.5, 0.5, 1.0), (0.5, 0.45, 1.08), 'further back.'), ('n05', (0.5, 0.5, 1.0), (0.62, 0.45, 1.15), None)],
 '14': [('n07', (0.5, 0.5, 1.0), (0.5, 0.5, 1.1), 'lightly.'), ('n08', (0.5, 0.5, 1.0), (0.5, 0.42, 1.1), None)],
 '15': [('DIAG_OPEN', None, None, None)],
 '16': [('n09', (0.5, 0.5, 1.0), (0.48, 0.5, 1.08), None)],
 '17': [('n10', (0.5, 0.5, 1.0), (0.5, 0.5, 1.04), 'promptly.'), ('eye', (0.5, 0.5, 1.0), (0.5, 0.48, 1.08), None)],
 '18': [('n11', (0.5, 0.5, 1.0), (0.55, 0.48, 1.06), None)],
 '19': [('street', (0.5, 0.5, 1.06), (0.5, 0.5, 1.0), None)]}
LABEL={'03': ('side', 'WHY DO TIGHT\nGLASSES STILL\nSLIP DOWN?', ''),
 '04': ('side', 'TIGHT IS NOT\nTHE SAME\nAS SECURE', ''),
 '05': ('side', 'SEEN FROM\nABOVE', 'The arms press in too early'),
 '07': ('topr', 'THE COMMON MISTAKE', 'Bending the arms in harder'),
 '09': ('side', 'CAN IT GIVE YOU\nA HEADACHE?', 'It can'),
 '11b': ('box', 'THE ONE-FINGER CHECK', 'Between the arm and your head'),
 '13a': ('box', 'ONLY ONE SIDE HURTS?', 'Few heads are perfectly even'),
 '15': ('side', 'RESTING,\nNOT GRIPPING', 'Nose, sides, behind the ears'),
 '18': ('box', 'LEFT, RIGHT, OR BOTH?', 'Tell us in the comments'),
 '19': ('left', 'LUNETTES\nART LAB', '249 Riley Street\nSurry Hills, Sydney\nlunettesartlab.com'),
 '17a': ('top', "WHEN IT ISN'T THE FIT", 'See your GP or optometrist')}
FAST=['01a', '05', '13b', '14b']
