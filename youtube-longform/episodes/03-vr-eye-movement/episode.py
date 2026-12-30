# TEXT: 말할 문장, P: 장면별 (그림, 시작 확대, 끝 확대, 그림이 바뀌는 문장 끝), LABEL: 화면 글자, FAST: 더 늦출 장면
TEXT={
'01':"Hold one finger out to the side. Now, look at it. Did your head turn, or only your eyes?",
'02':"Some people mostly move their eyes. Others mostly turn their head. And you've probably never thought about which one you are.",
'03':"So why would that matter for your glasses?",
'04':"A multifocal lens has different areas. Distance through the top. Screens through the middle. And reading near the bottom. You find each one by moving your eyes, and your head.",
'05':"Your prescription says how strong the lens should be. It doesn't say how you move. So two people with the same prescription can use the same lens very differently.",
'06':"When the lens and the habit don't match, people often describe the same things. The sides feel wavy. The screen feels narrow. And you keep hunting for the clear part.",
'07':"One person spends the whole day across two monitors. Another drives all day, and only reads now and then.",
'08':"So here's how we do it at Lunettes Art Lab. First, we ask about your day. What do you look at, how far away is it, and when does it feel awkward?",
'09':"Then you put on a VR headset. It's called the Behavioural Eye Movement Scan. While you do a few viewing tasks, it records how your eyes and head move.",
'10':"The report shows your gaze pattern at three distances. Far away. At screen distance. And up close.",
'11':"We read it alongside your prescription, and your everyday tasks. For compatible Stepper lenses, it can help shape how the lens changes from distance towards reading.",
'12':"Then we fit the frame on your face, before we measure for the lenses. And we fit it again, when you collect them.",
'13':"Now, the honest part. This is a measurement for choosing lenses. It isn't an eye test, and it isn't vision therapy. And it can't guarantee that you'll adapt.",
'14':"If walking feels unsafe in your glasses, have them reviewed. And if your vision changes suddenly, or you have eye pain, flashes, or new floaters, see an optometrist or GP promptly.",
'15':"So, try the finger again. Are you a head mover, or an eye mover? Tell us in the comments.",
'16':"And if you're choosing new lenses, book a Personalised Vision Scan. There's no separate fee for the scan. We're Lunettes Art Lab, at 249 Riley Street, Surry Hills, in Sydney."}
C=(.5,.5,1.0)
P={
'01':[('v01',C,(.55,.45,1.08),None)],
'02':[('v02',C,(.5,.45,1.12),None)],
'03':[('v03',C,(.48,.5,1.04),None)],
'04':[('v04',C,(.5,.5,1.1),None)],
'05':[('v05',C,(.48,.5,1.12),None)],
'06':[('v06',C,(.42,.45,1.1),None)],
'07':[('v07',C,(.5,.48,1.08),'monitors.'),('v08',C,(.52,.48,1.08),None)],
'08':[('v11',C,(.48,.48,1.08),None)],
'09':[('v09',C,(.42,.4,1.14),None)],
'10':[('v10',C,(.46,.5,1.12),None)],
'11':[('d14',C,(.5,.45,1.1),None)],
'12':[('k10',C,(.4,.42,1.12),None)],
'13':[('v03',(.46,.52,1.05),C,None)],
'14':[('v12',C,(.42,.44,1.04),None)],
'15':[('v01',(.55,.45,1.08),C,None)],
'16':[('end_street',(.5,.5,1.06),C,None)]}
LABEL={
'03':('side','WHAT YOUR\nPRESCRIPTION\nDOES NOT SAY',''),
'06':('box','WHEN IT DOES NOT MATCH','Wavy sides, narrow screen, lifted chin'),
'08':('box','HOW WE DO IT','1. We start with your day'),
'09':('box','2. THE EYE MOVEMENT SCAN','A VR headset records eyes and head'),
'10':('box','3. FAR, SCREEN, AND CLOSE','Your gaze pattern at each distance'),
'12':('box','4. FITTED TWICE','Before measuring, and at collection'),
'13':('side','WHAT IT\nIS NOT','Not an eye test\nNot vision therapy\nNo guarantee you will adapt'),
'14':('box','DO NOT WAIT','Sudden changes need prompt care'),
'15':('box','HEAD MOVER OR EYE MOVER?','Tell us in the comments'),
'16':('cta','BOOK A VISION\nSCAN','No separate scan fee\n249 Riley Street, Surry Hills\nlunettesartlab.com')}
FAST=['05','07b','08','09','12']
