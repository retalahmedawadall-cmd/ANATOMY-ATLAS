// Content summarised from standard A&P references (OpenStax Anatomy & Physiology, MedlinePlus). Verify before presenting.
// organ: n=name, loc=location, fn=function, f=fact, p=position, s=scale, m=1 -> mirrored pair
export const S = [
{id:'skeletal',name:'Skeletal System',color:'#c9b27c',desc:'Bones, joints and cartilage that support the body, protect organs and store minerals.',
 how:'Bones give a rigid frame; muscles pull on them across joints to create movement; red bone marrow makes blood cells; bone stores calcium and phosphate.',
 links:'Muscular (movement), Circulatory (blood cell production in marrow), Endocrine (hormones regulate calcium).',
 organs:[
 {id:'skull',n:'Skull',loc:'Head',fn:'Protects the brain and supports the face and sense organs.',f:'The adult skull has 22 bones (8 cranial, 14 facial).',p:[0,3.4,0],s:[.78,.9,.78]},
 {id:'ribcage',n:'Rib Cage',loc:'Chest (thorax)',fn:'Protects the heart and lungs and helps breathing by moving with the diaphragm.',f:'Humans have 12 pairs of ribs.',p:[0,1.9,0],s:[.95,.95,.55]},
 {id:'femur',n:'Femur',loc:'Thigh',fn:'Bears body weight and forms the hip and knee joints.',f:'It is the longest and strongest bone in the body.',p:[.45,-1.2,0],s:[.18,1.4,.18]}]},
{id:'muscular',name:'Muscular System',color:'#c0564b',desc:'Skeletal, smooth and cardiac muscle that produce movement and force.',
 how:'A nerve signal reaches a muscle fibre, calcium is released, actin and myosin filaments slide past each other, and the muscle contracts using ATP.',
 links:'Nervous (control), Skeletal (levers), Circulatory (oxygen supply), Respiratory (breathing muscles).',
 organs:[
 {id:'biceps',n:'Biceps Brachii',loc:'Front of the upper arm',fn:'Flexes the elbow and turns the forearm palm-up.',f:'"Biceps" means two heads: it has two origins at the shoulder.',p:[1.4,1.9,.05],s:[.2,.55,.2],m:1},
 {id:'quadriceps',n:'Quadriceps Femoris',loc:'Front of the thigh',fn:'Extends the knee for walking, running and standing up.',f:'It is a group of four muscles.',p:[-.45,-1,.1],s:[.28,1.1,.28]}]},
{id:'nervous',name:'Nervous System',color:'#f2c230',desc:'Brain, spinal cord and nerves that sense, process and respond to information.',
 how:'Receptors detect a stimulus, sensory neurons carry it to the brain or spinal cord, the CNS processes it, and motor neurons send a command to muscles or glands.',
 links:'Muscular (movement), Endocrine (hypothalamus controls the pituitary), Circulatory (blood supply to the brain).',
 organs:[
 {id:'brain',n:'Brain',loc:'Inside the skull',fn:'Controls thought, memory, senses, movement and many body functions.',f:'It contains roughly 86 billion neurons (estimate).',p:[0,3.5,0],s:[.6,.5,.6]},
 {id:'spinalcord',n:'Spinal Cord',loc:'Inside the vertebral column',fn:'Carries signals between brain and body and controls simple reflexes.',f:'In adults it ends near the L1–L2 vertebrae.',p:[0,1.5,-.2],s:[.07,1.6,.07]}]},
{id:'circulatory',name:'Circulatory System',color:'#d62839',desc:'Heart, blood and blood vessels that transport oxygen, nutrients, hormones and waste.',
 how:'The right heart sends blood to the lungs to pick up oxygen; the left heart pumps it through arteries to tissues; veins return it to the heart.',
 links:'Respiratory (gas exchange), Digestive (nutrients), Urinary (kidneys filter blood), Immune (white cells travel in blood).',
 organs:[
 {id:'heart',n:'Heart',loc:'Centre of the chest, tilted left',fn:'Pumps blood through the body. It has four chambers and four valves.',f:'It beats roughly 100,000 times a day.',p:[.2,1.9,.25],s:[.3,.35,.28]},
 {id:'aorta',n:'Aorta',loc:'From the heart down the torso',fn:'Largest artery; carries oxygen-rich blood from the left ventricle to the body.',f:'Its elastic walls smooth out the pulses of each heartbeat.',p:[0,1,-.1],s:[.08,1.1,.08]}]},
{id:'respiratory',name:'Respiratory System',color:'#4aa3df',desc:'Airways and lungs that bring oxygen in and remove carbon dioxide.',
 how:'The diaphragm contracts, air flows through the trachea into the lungs, oxygen crosses the alveoli into blood, and CO₂ leaves when you exhale.',
 links:'Circulatory (transports gases), Muscular (diaphragm), Nervous (brainstem controls breathing rate).',
 organs:[
 {id:'lungs',n:'Lungs',loc:'Either side of the heart in the chest',fn:'Exchange oxygen and carbon dioxide with the blood in tiny air sacs called alveoli.',f:'The right lung has three lobes, the left has two.',p:[.65,2,0],s:[.45,.8,.4],m:1},
 {id:'trachea',n:'Trachea',loc:'Neck and upper chest',fn:'Windpipe that carries air to the bronchi; C-shaped cartilage rings keep it open.',f:'It is about 10–12 cm long in adults.',p:[0,2.9,.05],s:[.07,.5,.07]},
 {id:'diaphragm',n:'Diaphragm',loc:'Base of the chest',fn:'Main breathing muscle; it contracts and flattens to draw air in.',f:'It separates the chest from the abdomen.',p:[0,1.05,0],s:[.85,.08,.5]}]},
{id:'digestive',name:'Digestive System',color:'#e08e45',desc:'The gut and accessory organs that break food down and absorb nutrients.',
 how:'Food is chewed, mixed with stomach acid and enzymes, nutrients are absorbed in the small intestine, and water is absorbed in the large intestine.',
 links:'Circulatory (carries nutrients), Endocrine (insulin), Nervous (gut movement), Immune (gut defence).',
 organs:[
 {id:'liver',n:'Liver',loc:'Upper right abdomen',fn:'Makes bile, processes nutrients, stores glycogen and detoxifies blood.',f:'It is the largest internal organ.',p:[-.4,1.15,.2],s:[.5,.3,.3]},
 {id:'stomach',n:'Stomach',loc:'Upper left abdomen',fn:'Mixes food with hydrochloric acid and pepsin to begin protein digestion.',f:'Its mucus lining protects it from its own acid.',p:[.35,.95,.25],s:[.33,.28,.25]},
 {id:'smallint',n:'Small Intestine',loc:'Central abdomen',fn:'Main site of digestion and nutrient absorption.',f:'Villi and microvilli hugely increase its surface area.',p:[0,.3,.2],s:[.55,.35,.3]}]},
{id:'urinary',name:'Urinary System',color:'#8a63d2',desc:'Kidneys, ureters, bladder and urethra that filter blood and remove liquid waste.',
 how:'Blood is filtered in nephrons, useful water and salts are reabsorbed, the remaining urine flows via ureters to the bladder and is released.',
 links:'Circulatory (filters blood), Endocrine (ADH, aldosterone), Nervous (bladder control).',
 organs:[
 {id:'kidneys',n:'Kidneys',loc:'Back of the abdomen, either side of the spine',fn:'Filter blood, balance water and electrolytes and help regulate blood pressure.',f:'Each kidney has about a million nephrons.',p:[.45,.9,-.3],s:[.15,.26,.12],m:1},
 {id:'bladder',n:'Urinary Bladder',loc:'Pelvis',fn:'Stores urine until it is released.',f:'Its muscular wall is called the detrusor muscle.',p:[0,-.45,.2],s:[.24,.22,.22]}]},
{id:'endocrine',name:'Endocrine System',color:'#2fb57f',desc:'Glands that release hormones to regulate growth, metabolism and balance.',
 how:'A gland releases a hormone into the blood; it travels to target cells with matching receptors; negative feedback keeps levels stable.',
 links:'Nervous (hypothalamus–pituitary), Circulatory (hormone transport), Digestive and Urinary (metabolism, fluid balance).',
 organs:[
 {id:'pituitary',n:'Pituitary Gland',loc:'Base of the brain',fn:'Releases hormones that control other glands, growth and water balance.',f:'It is pea-sized and called the "master gland".',p:[0,3.25,.2],s:[.07,.07,.07]},
 {id:'thyroid',n:'Thyroid Gland',loc:'Front of the neck',fn:'Makes thyroid hormones that set the metabolic rate.',f:'It needs iodine to make its hormones.',p:[0,2.6,.15],s:[.2,.1,.08]},
 {id:'pancreas',n:'Pancreas',loc:'Behind the stomach',fn:'Releases insulin and glucagon to control blood sugar, plus digestive enzymes.',f:'It works as both an endocrine and a digestive organ.',p:[0,.75,.05],s:[.5,.09,.14]}]},
{id:'immune',name:'Immune & Lymphatic Systems',color:'#e0689f',desc:'Cells, tissues and lymph vessels that defend against infection and drain fluid.',
 how:'Barriers block germs; white blood cells detect and destroy invaders; lymph returns tissue fluid to the blood and passes through lymph nodes for checking.',
 links:'Circulatory (cells travel in blood), Integumentary (skin barrier), Digestive (gut defence).',
 organs:[
 {id:'thymus',n:'Thymus',loc:'Upper chest behind the sternum',fn:'Where T lymphocytes mature.',f:'It is most active in childhood and shrinks with age.',p:[0,2.35,.3],s:[.2,.22,.08]},
 {id:'spleen',n:'Spleen',loc:'Upper left abdomen',fn:'Filters blood, removes old red cells and helps immune responses.',f:'It is the largest lymphatic organ.',p:[.75,1.1,-.1],s:[.15,.28,.14]}]},
{id:'integumentary',name:'Integumentary System',color:'#d9a07c',desc:'Skin, hair and nails that protect the body and help regulate temperature.',
 how:'Skin forms a barrier, sweat cools the body, receptors sense touch and temperature, and sunlight helps skin make vitamin D.',
 links:'Nervous (touch receptors), Circulatory (heat loss), Immune (barrier defence), Endocrine (vitamin D).',
 organs:[
 {id:'skin',n:'Skin',loc:'Covers the whole body',fn:'Barrier against germs and water loss; regulates temperature; senses touch.',f:'It is the body\'s largest organ and has three layers: epidermis, dermis, hypodermis.',p:[0,1.2,0],s:[1.15,1.95,.64]}]},
{id:'reproductive',name:'Reproductive System',color:'#b455b8',desc:'Organs that produce sex hormones and gametes for reproduction.',
 how:'Gonads make gametes (sperm or eggs) and sex hormones; fertilisation joins the gametes; in females the uterus supports the developing embryo.',
 links:'Endocrine (hormone control), Nervous (signalling), Circulatory (blood supply).',
 organs:[
 {id:'uterus',n:'Uterus',loc:'Female pelvis',fn:'Muscular organ where a fertilised egg implants and a foetus develops.',f:'Its lining is shed during menstruation if no pregnancy occurs.',p:[0,-.2,.12],s:[.18,.22,.14]},
 {id:'testes',n:'Testes',loc:'Scrotum',fn:'Produce sperm and the hormone testosterone.',f:'They sit outside the abdomen where it is slightly cooler.',p:[.14,-.95,.2],s:[.09,.12,.09],m:1}]}
];
// q: question, o: options, a: correct index, e: explanation, s: system id (or 'general')
export const QZ = [
{s:'general',q:'The study of body structure is called:',o:['Physiology','Anatomy','Pathology','Ecology'],a:1,e:'Anatomy studies structure; physiology studies how structures function.'},
{s:'general',q:'Homeostasis means keeping the internal environment stable.',o:['True','False'],a:0,e:'Body systems work together, often via negative feedback, to maintain stable conditions.'},
{s:'skeletal',q:'How many bones are in the adult skull?',o:['8','14','22','32'],a:2,e:'8 cranial + 14 facial bones = 22.'},
{s:'muscular',q:'Which muscle is the main muscle of breathing?',o:['Biceps','Diaphragm','Quadriceps','Trapezius'],a:1,e:'The diaphragm contracts and flattens to draw air in.'},
{s:'nervous',q:'Neurons carry signals. Which part is the CNS?',o:['Brain and spinal cord','Arm nerves only','Brain and heart','Spinal cord and muscles'],a:0,e:'The central nervous system is the brain and spinal cord.'},
{s:'circulatory',q:'Oxygen-rich blood leaves the heart through the aorta.',o:['True','False'],a:0,e:'The left ventricle pumps oxygenated blood into the aorta.'},
{s:'respiratory',q:'Gas exchange happens in the:',o:['Trachea','Bronchi','Alveoli','Diaphragm'],a:2,e:'Alveoli are thin-walled air sacs surrounded by capillaries.'},
{s:'digestive',q:'Most nutrient absorption occurs in the:',o:['Stomach','Small intestine','Liver','Oesophagus'],a:1,e:'Villi in the small intestine give a large absorptive surface.'},
{s:'urinary',q:'The functional filtering unit of the kidney is the:',o:['Alveolus','Neuron','Nephron','Villus'],a:2,e:'Each kidney has around a million nephrons.'},
{s:'endocrine',q:'Insulin is produced by the:',o:['Thyroid','Pancreas','Liver','Pituitary'],a:1,e:'Beta cells of the pancreas release insulin.'}
];
