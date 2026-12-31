/* 知因健康 · 医学科普参考与演示数据
 * 说明：本文件仅包含结构化药品科普、非处方药自我护理参考与演示种子数据。
 * 所有用量均为成人常见 OTC 说明书典型示例，实际用药须以手中药盒说明书及医生/药师意见为准。
 */
(function () {
  'use strict';

  var TRIGGER_CATEGORIES = [
    { id: '饮食', icon: '🥢', color: '#e4785b' },
    { id: '睡眠与环境', icon: '🌙', color: '#5b6ec7' },
    { id: '作息疲劳', icon: '⚡', color: '#d99a2b' },
    { id: '情绪压力', icon: '🌊', color: '#1f6b5c' },
    { id: '运动与其他', icon: '🏃', color: '#3b9b82' }
  ];

  var TRIGGER_PRESETS = [
    { title: '一次性吃了两盒周黑鸭鸭架（麻辣重盐）', category: '饮食', tags: ['辛辣', '高盐', '一次性过量'], detail: '宵夜吃得较多，麻辣鸭架偏咸偏辣，饮水偏少' },
    { title: '在办公室的椅子上睡着了（未盖外套、空调直吹）', category: '睡眠与环境', tags: ['受凉', '温差', '姿势不良'], detail: '午睡直接在工位椅子上睡着，颈部肩部暴露在空调风口下' },
    { title: '熬夜到凌晨 1 点后入睡', category: '作息疲劳', tags: ['熬夜', '睡眠不足'], detail: '比平常晚睡 2 小时以上，第二天起得早' },
    { title: '连续加班 / 精神高度紧张', category: '情绪压力', tags: ['压力', '疲劳'], detail: '长时间赶进度，压力大、喝水少、吃饭不规律' },
    { title: '火锅 / 烧烤配冰饮', category: '饮食', tags: ['辛辣', '油腻', '生冷'], detail: '又辣又油，冷热交替吃得多' },
    { title: '聚餐饮酒', category: '饮食', tags: ['酒精', '高盐'], detail: '饮酒超过平时量，夜间睡得浅' },
    { title: '长时间吹空调 / 换季温差大', category: '睡眠与环境', tags: ['受凉', '温差', '干燥'], detail: '室内空调温度低或室内外温差大' },
    { title: '久坐超过 4 小时不动', category: '运动与其他', tags: ['久坐', '姿势不良'], detail: '持续伏案工作，颈肩腰背僵硬' },
    { title: '运动后大量出汗受风', category: '运动与其他', tags: ['受凉', '疲劳'], detail: '出汗后未及时擦干换衣，吹风受凉' },
    { title: '接触粉尘 / 花粉 / 尘螨', category: '睡眠与环境', tags: ['粉尘', '花粉', '过敏原'], detail: '打扫卫生扬灰、户外花粉季或换了未晒的床品' }
  ];

  var BODY_AREAS = [
    { id: 'mouth', name: '口舌', x: 100, y: 58, color: '#e4785b' },
    { id: 'face', name: '面部皮肤', x: 118, y: 42, color: '#d99a2b' },
    { id: 'throat', name: '咽喉', x: 100, y: 82, color: '#3b9b82' },
    { id: 'head', name: '头颈', x: 82, y: 44, color: '#5b6ec7' },
    { id: 'nose', name: '鼻腔呼吸', x: 90, y: 50, color: '#4f91b8' },
    { id: 'stomach', name: '胃部', x: 86, y: 126, color: '#d9822b' },
    { id: 'gut', name: '肠道', x: 108, y: 150, color: '#b8753e' },
    { id: 'body', name: '肌肉/全身', x: 138, y: 150, color: '#5a8f7b' }
  ];

  var SYMPTOM_CATALOG = [
    { id: 'mouth_ulcer', name: '口舌起泡 / 口腔溃疡', short: '口舌起泡', area: 'mouth', guideId: 'mouth_blister', hints: ['辛辣', '高盐', '熬夜', '压力', '创伤', '睡眠不足'] },
    { id: 'lip_herpes', name: '嘴唇边缘成簇小水疱', short: '唇周水疱', area: 'mouth', guideId: 'mouth_blister', hints: ['熬夜', '疲劳', '受凉', '睡眠不足', '压力'] },
    { id: 'acne_red', name: '脸上红肿痘痘', short: '红肿痘', area: 'face', guideId: 'acne', hints: ['辛辣', '油腻', '高糖', '熬夜', '压力'] },
    { id: 'cold_nose', name: '鼻塞流涕 / 着凉感冒', short: '鼻塞感冒', area: 'nose', guideId: 'cold_fever', hints: ['受凉', '温差', '疲劳', '熬夜', '睡眠不足'] },
    { id: 'fever', name: '发热 / 头痛身酸', short: '发热头痛', area: 'head', guideId: 'cold_fever', hints: ['受凉', '感染接触', '疲劳', '熬夜'] },
    { id: 'sore_throat', name: '咽喉干痛 / 嗓子哑', short: '咽喉痛', area: 'throat', guideId: 'throat', hints: ['辛辣', '受凉', '干燥', '熬夜', '用嗓过度'] },
    { id: 'indigestion', name: '胃胀 / 积食不消化', short: '胃胀积食', area: 'stomach', guideId: 'indigestion', hints: ['一次性过量', '油腻', '暴饮暴食', '生冷', '酒精'] },
    { id: 'diarrhea', name: '腹泻 / 肚子不舒服', short: '腹泻', area: 'gut', guideId: 'diarrhea', hints: ['生冷', '辛辣', '酒精', '油腻', '不洁饮食'] },
    { id: 'allergy', name: '打喷嚏鼻痒 / 清涕', short: '过敏喷嚏', area: 'nose', guideId: 'allergy', hints: ['粉尘', '花粉', '过敏原', '温差', '干燥'] },
    { id: 'muscle_ache', name: '颈肩腰酸 / 肌肉痛', short: '肌肉酸痛', area: 'body', guideId: 'muscle_ache', hints: ['久坐', '姿势不良', '受凉', '运动过量'] },
    { id: 'other', name: '其他身体小信号', short: '其他信号', area: 'body', guideId: null, hints: [] }
  ];

  var MED_LIBRARY = [
    {
      id: 'ibuprofen', name: '布洛芬', en: 'Ibuprofen', category: '解热镇痛', tagClass: 'coral',
      group: 'nsaid', route: '口服', defaultDose: '0.2g', defaultTimes: ['08:00', '14:00', '20:00'],
      tagline: '退烧、缓解头痛/牙痛/肌肉酸痛的非甾体抗炎药（NSAID）',
      ingredients: '布洛芬（Ibuprofen），非甾体抗炎药（Non-Steroidal Anti-Inflammatory Drugs, NSAIDs）',
      mechanism: '抑制前列腺素合成，从而减轻炎症反应、降低体温和缓解疼痛。只缓解症状，不杀灭病毒或细菌。',
      indications: '普通感冒或流感引起的发热；轻至中度头痛、偏头痛、牙痛、痛经、肌肉关节痛。',
      dosage: '普通片/胶囊（常见 0.2g）：成人一次 0.2g；若持续疼痛或发热，可间隔 4–6 小时重复 1 次，24 小时不得超过 4 次（即 0.8g）。缓释胶囊（常见 0.3g）：一次 1 粒，一日 2 次（早、晚），整粒吞服不可掰开。',
      limits: '自行用药：解热不超过 3 天，镇痛不超过 5 天。具体剂量上限以手中药盒说明书为准。',
      sideEffects: ['胃部不适、恶心、烧心', '少数人皮疹、头晕、耳鸣', '长期或大剂量服用可致消化道溃疡出血、肾功能损伤'],
      contraindications: ['活动性消化道溃疡/出血，或曾因阿司匹林/NSAIDs 引发胃出血者', '对阿司匹林或其他 NSAIDs 过敏（如诱发哮喘、皮疹）者', '孕晚期禁用；备孕及孕期其他阶段一般避免，须严格遵医嘱', '严重心、肝、肾功能不全者', '慎用：高龄、正在服抗凝/抗血小板药（阿司匹林、华法林等）、高血压或脱水者'],
      interactions: ['避免与其他口服 NSAIDs（萘普生、双氯芬酸口服剂、阿司匹林镇痛剂量）叠加', '与抗凝药、糖皮质激素合用会显著增加胃肠道出血风险', '大量饮酒会叠加胃黏膜刺激'],
      tips: '建议饭后或随餐服，多喝温水。普通感冒发热不到难受程度不一定非要吃退烧药；若与外用双氯芬酸叠加，先咨询药师。'
    },
    {
      id: 'acetaminophen', name: '对乙酰氨基酚', en: 'Paracetamol / Acetaminophen', category: '解热镇痛', tagClass: 'coral',
      group: 'acetaminophen', route: '口服', defaultDose: '0.5g', defaultTimes: ['08:00', '14:00', '20:00'],
      tagline: '温和退烧止痛（泰诺、必理通等有效成分），胃肠刺激相对小',
      ingredients: '对乙酰氨基酚（Paracetamol，亦称 Acetaminophen）',
      mechanism: '主要作用于中枢神经系统抑制前列腺素合成，解热镇痛，但抗炎作用很弱，不刺激胃黏膜（相对布洛芬而言）。',
      indications: '感冒发热，以及头痛、牙痛、咽痛、肌肉痛等轻中度疼痛。',
      dosage: '常见片剂 0.5g：成人一次 1 片（0.5g），若持续症状，间隔 4–6 小时可重复 1 次，24 小时不超过 4 次。为安全起见，自行用药每日总剂量建议控制在 2g 以内；缓释片按说明书（常见间隔 8 小时）。',
      limits: '自行用药解热不超过 3 天、镇痛不超过 5 天。',
      sideEffects: ['常规剂量下胃肠反应较少', '超剂量服用可导致严重甚至不可逆的肝损伤'],
      contraindications: ['严重肝、肾功能不全者禁用或严格遵医嘱', '长期大量饮酒、酗酒者及严重营养不良者慎用（肝毒性风险升高）'],
      interactions: ['严禁与含对乙酰氨基酚的复方感冒药叠加！如感冒灵、泰诺感冒片、白加黑、快克等（以成分表是否写“对乙酰氨基酚”为准）', '服药期间忌酒'],
      tips: '很多复方感冒药里已经加了“对乙酰氨基酚”，叠加吃等于超量伤肝。吃任何一种感冒药前先翻看成分表。'
    },
    {
      id: 'compound_cold', name: '复方感冒灵颗粒', en: 'Compound Ganmaoling', category: '感冒呼吸', tagClass: 'blue',
      group: 'acetaminophen', extraGroups: ['sedating_antihistamine'], route: '口服', defaultDose: '1袋', defaultTimes: ['08:00', '14:00', '20:00'],
      tagline: '缓解感冒引起的发热、头痛、鼻塞、流涕（中西药复方）',
      ingredients: '常见组方含对乙酰氨基酚、马来酸氯苯那敏、咖啡因及金银花等中药成分（不同厂家配方有差异，务必看药盒成分表）',
      mechanism: '对乙酰氨基酚退热镇痛；氯苯那敏（第一代抗组胺药）减轻流涕喷嚏但有嗜睡副作用；咖啡因减轻困倦。',
      indications: '感冒引起的头痛、发热、鼻塞、流涕、咽痛。',
      dosage: '常见规格（含对乙酰氨基酚 200mg）：成人一次 1 袋，一日 3 次，开水冲服。不同品牌每袋含量差异大，务必按药盒说明书。',
      limits: '服用 3 天症状无改善或加重，应停药就医。',
      sideEffects: ['嗜睡、困倦、口干', '偶有胃肠不适、皮疹'],
      contraindications: ['服药期间严禁驾驶、骑车、高空作业或操作精密机械', '青光眼、前列腺肥大、严重甲亢/高血压患者及孕妇哺乳期慎用或遵医嘱'],
      interactions: ['含对乙酰氨基酚：不可与对乙酰氨基酚片、泰诺感冒片等其他感冒药同服', '含氯苯那敏：忌酒，避免与其他镇静催眠药同服', '不建议自行叠加布洛芬，确需联用请先咨询药师'],
      tips: '“吃了感冒药怎么还是困”通常来自氯苯那敏。晚上睡前服也要考虑第二天早起通勤是否会犯困。'
    },
    {
      id: 'jianwei', name: '健胃消食片', en: 'Jianwei Xiaoshi Pian (Chinese Patent Medicine)', category: '消化胃肠', tagClass: 'amber',
      group: 'none', route: '口服', defaultDose: '3片', defaultTimes: ['12:30', '18:30'],
      tagline: '用于脾胃虚弱所致的食积、饭后饱胀嗳气（常见中成药）',
      ingredients: '常见组方为太子参、陈皮、山药、炒麦芽、山楂（以所购药盒说明书为准）',
      mechanism: '中成药，中医认为可健胃消食；常用于饮食不节、吃多了油腻不易消化食物后的轻度饱胀不适。',
      indications: '脾胃虚弱所致的食积，症见不思饮食、嗳腐酸臭、脘腹胀满；消化不良见上述证候者。',
      dosage: '常见 0.8g/片规格：成人一次 3 片，一日 3 次，嚼服。注意：市面上另有 0.5g/片等规格，片数吃法不同！购买新规格时必须先核对每片重量与说明书片数，儿童按年龄酌减。',
      limits: '连续服用 3 天症状无缓解，建议就医消化内科，不要把它当长期保健品天天吃。',
      sideEffects: ['按说明书常规服用不良反应较少', '个别人胃部不适或过敏'],
      contraindications: ['孕妇、哺乳期妇女、儿童及糖尿病患者（部分含蔗糖辅料）建议先咨询医生或药师', '出现急性剧烈腹痛、持续呕吐、发热或便血时，不要自行当“吃撑了”处理'],
      interactions: ['不建议与其他助消化药盲目叠加；与其他处方药同服有疑问时咨询药师'],
      tips: '更适合偶尔一顿吃撑后的饱胀嗳气。平时七分饱、细嚼慢咽、餐后散步 15 分钟，比依赖消化药更有效。'
    },
    {
      id: 'smectite', name: '蒙脱石散', en: 'Diosmectite / Montmorillonite Powder', category: '消化胃肠', tagClass: 'amber',
      group: 'adsorbent', route: '口服', defaultDose: '3g（1袋）', defaultTimes: ['08:00', '12:30', '18:30'],
      tagline: '物理吸附止泻剂，同时千万记得补水防脱水',
      ingredients: '蒙脱石（Diosmectite）',
      mechanism: '不吸收入血，在肠道内吸附病原体及毒素并保护肠黏膜。',
      indications: '成人及儿童急、慢性腹泻（口服主要缓解腹泻次数，关键治疗是防脱水）。',
      dosage: '成人一次 1 袋（3g），一日 3 次；倒入约 50ml 温开水中搅拌均匀后快速服完（宜在两餐之间或遵医嘱）。',
      limits: '大便成形后即可考虑停药，不宜长期连续服用；急性腹泻超过 48 小时不缓解请就医。',
      sideEffects: ['便秘或大便干结（出现后可减量或停用）', '偶见轻微腹胀'],
      contraindications: ['肠梗阻患者禁用', '便秘者慎用；若出现明显腹胀、排便困难及时停用'],
      interactions: ['吸附能力强：与抗生素、益生菌、口服补液以外的其他口服药同服会影响吸收，必须间隔至少 1–2 小时（通常建议蒙脱石饭前/两餐间单独吃）'],
      tips: '腹泻最怕脱水而不是“拉几次”。配合口服补液盐（III）分次补水，比单纯追求止泻更重要。'
    },
    {
      id: 'ors', name: '口服补液盐（III）', en: 'Oral Rehydration Salts III (ORS III)', category: '消化胃肠', tagClass: 'amber',
      group: 'none', route: '口服', defaultDose: '250ml冲调液', defaultTimes: ['09:00', '15:00'],
      tagline: '腹泻、大量出汗后补充水和电解质，按比例冲调是关键',
      ingredients: '葡萄糖、氯化钠、氯化钾、枸橼酸钠等精确配比（低渗配方）',
      mechanism: '利用肠道葡萄糖-钠协同转运机制，高效促进水分和电解质吸收。',
      indications: '预防和治疗轻中度脱水（常见于急性腹泻、呕吐或大量出汗后）。',
      dosage: '以常见每袋 5.125g 规格为例：严格加温开水至 250ml（务必核对所购说明书标注的水量），搅拌溶解后少量多次口服。',
      limits: '腹泻期间可随时少量多次饮用；若完全无法进水或尿量显著减少，立即就医静脉补液。',
      sideEffects: ['偶有恶心，放慢饮用速度可改善', '冲调过浓过量可能引起高钠血症'],
      contraindications: ['严重呕吐无法口服、休克、严重少尿或无尿者禁用口服补液，需立即急诊', '严重肾功能不全者遵医嘱'],
      interactions: ['冲调后不要额外加糖、加盐或牛奶；不要凭感觉冲浓或冲淡'],
      tips: '少量多次：每次喝几口，间隔 5–10 分钟，即使吐了休息 10 分钟后再小口试。'
    },
    {
      id: 'chlorhexidine', name: '复方氯己定含漱液', en: 'Compound Chlorhexidine Gargle', category: '口腔咽喉', tagClass: 'teal',
      group: 'none', route: '含漱', defaultDose: '10ml', defaultTimes: ['08:00', '20:00'],
      tagline: '口腔局部抗菌含漱液，口腔溃疡/牙龈发炎的辅助护理',
      ingredients: '葡萄糖酸氯己定、甲硝唑（常见复方组方，以说明书为准）',
      mechanism: '广谱抗菌作用，减少口腔内细菌数量，辅助减轻口腔溃疡周围的炎症刺激。',
      indications: '牙龈炎、冠周炎、口腔黏膜炎等引起的牙龈出血、牙周脓肿、口腔黏膜溃疡等的辅助治疗。',
      dosage: '成人一次 10–15ml（约瓶盖刻度或遵说明书），含漱 1–2 分钟后吐出，一日 2 次（早晚刷牙后）。切勿吞咽！',
      limits: '通常连续使用不超过 5–7 天（以说明书为准），不建议长期当日常漱口水用。',
      sideEffects: ['牙齿、舌背或补牙材料表面着色（停药后多可逐渐消退）', '味觉暂时改变、口腔黏膜轻微刺激或脱皮'],
      contraindications: ['对氯己定过敏者禁用', '儿童慎用以防误吞'],
      interactions: ['与牙膏同用可能降低效果：建议刷牙后间隔 30 分钟再含漱', '含漱后 30 分钟内避免进食饮水'],
      tips: '含漱液只是“清扫环境”的辅助角色。舌头上的溃疡/泡超过 2 周不好，需要口腔科面诊而非一直漱口。'
    },
    {
      id: 'xidian', name: '西地碘含片', en: 'Cydiodine Buccal Tablets', category: '口腔咽喉', tagClass: 'teal',
      group: 'none', route: '含服', defaultDose: '1片（1.5mg）', defaultTimes: ['09:00', '14:00', '19:00'],
      tagline: '口内含服的局部消毒杀菌含片',
      ingredients: '西地碘（活性碘分子）',
      mechanism: '在唾液作用下迅速释放碘分子，直接卤化菌体蛋白质，杀灭口腔咽部微生物。',
      indications: '慢性咽喉炎、口腔溃疡、慢性牙龈炎、牙周炎。',
      dosage: '常见 1.5mg/片：成人一次 1 片，在口腔内慢慢含化，一日 3–4 次（或遵说明书），不要嚼碎或直接吞服。',
      limits: '连续使用一般不超过 5–7 天或遵说明书，症状不缓解请就医。',
      sideEffects: ['短暂口麻、口腔刺激感', '偶见过敏反应或咽喉刺激'],
      contraindications: ['对碘过敏者禁用', '甲状腺疾病（甲亢、桥本甲状腺炎、甲状腺结节功能异常等）患者慎用或遵医嘱', '孕妇及哺乳期妇女慎用，须遵说明书或医嘱'],
      interactions: ['避免与碱性药物同时含服影响药效'],
      tips: '舌面破溃很厉害时含碘片可能有明显刺痛感，耐受差不必硬扛，改用温和漱口或咨询医生。'
    },
    {
      id: 'xiguashuang', name: '西瓜霜喷剂 / 含片', en: 'Watermelon Frost Spray / Lozenge', category: '口腔咽喉', tagClass: 'teal',
      group: 'none', route: '外用喷敷', defaultDose: '适量', defaultTimes: ['10:00', '16:00', '21:00'],
      tagline: '常见中成药口腔局部护理制剂，清凉缓解不适',
      ingredients: '西瓜霜、硼砂（煅）、黄柏、黄连、冰片等（常见组方以说明书为准）',
      mechanism: '中成药，传统用于清热泻火、消肿止痛；现代证据质量有限，主要作局部症状缓解。',
      indications: '肺胃火热上蒸引起的口舌生疮、咽喉肿痛、牙龈肿痛等（按说明书功能主治）。',
      dosage: '喷剂：清洁口腔后，将药粉喷敷于患处，一次适量（薄薄一层即可），一日 3–4 次或遵说明书。含片则按说明书口内含服。',
      limits: '使用 3 天左右无改善或持续加重，或溃疡超过 2 周未愈，建议就诊。',
      sideEffects: ['局部短暂清凉或微刺激感', '个别人过敏反应'],
      contraindications: ['对本品成分过敏者禁用', '孕妇慎用（部分含冰片等成分，说明书常标孕妇慎用），儿童使用时注意防呛入气道'],
      interactions: ['喷药后尽量在口腔停留一段时间再喝水进食，不要立刻漱口冲掉'],
      tips: '属于辅助缓解不适的中成药，效果因人而异，不必叠加好几种口腔喷剂一起用。'
    },
    {
      id: 'acyclovir_cream', name: '阿昔洛韦乳膏', en: 'Aciclovir Cream', category: '皮肤外用', tagClass: 'purple',
      group: 'none', route: '皮肤外用', defaultDose: '适量薄涂', defaultTimes: ['09:00', '13:00', '17:00', '21:00'],
      tagline: '口唇边缘成簇小水疱（单纯疱疹）的抗病毒外用药',
      ingredients: '阿昔洛韦（Aciclovir）',
      mechanism: '抗病毒药，抑制单纯疱疹病毒 DNA 复制；在起疱初期（刚有灼热刺痛感时）使用效果最好。',
      indications: '单纯疱疹或带状疱疹感染（口唇疱疹最常见）。注意：只作用于皮肤疱疹病毒，不治普通阿弗他口腔溃疡。',
      dosage: '仅限口唇周围完整皮肤外用！取适量薄涂患处，常见说明书用法为白天每 2 小时 1 次（一日 4–6 次），连用 7 日；以药盒说明书为准。',
      limits: '连用 7 日仍不好转请咨询医生；反复发作或面积大者可咨询医生是否需口服抗病毒药（处方药）。',
      sideEffects: ['局部轻微灼痛、刺痛或干燥脱皮', '偶见红斑、瘙痒'],
      contraindications: ['严禁涂进舌头、口腔内部或眼睛！乳膏仅用于皮肤，舌头上的泡不能用阿昔洛韦乳膏涂抹', '对阿昔洛韦或更昔洛韦过敏者禁用'],
      interactions: ['避免涂药处再叠加其他化妆品或药膏覆盖'],
      tips: '怎么区分：嘴唇外缘皮肤上一簇密集小水疱、又痛又痒有灼热感，多是单纯疱疹（有传染性，避免亲吻、共用毛巾，勤洗手）；口腔内舌头或颊黏膜上一个/几个黄白色凹坑、周围发红，多是阿弗他溃疡，用阿昔洛韦乳膏没用。'
    },
    {
      id: 'bpo', name: '过氧化苯甲酰凝胶 2.5%', en: 'Benzoyl Peroxide (BPO)', category: '皮肤外用', tagClass: 'purple',
      group: 'none', route: '皮肤外用', defaultDose: '薄涂患处', defaultTimes: ['21:30'],
      tagline: '红肿炎性痘的经典 OTC 外用抗菌药（如班赛），无抗生素耐药性',
      ingredients: '过氧化苯甲酰（Benzoyl Peroxide, BPO），常见浓度 2.5% 或 5%',
      mechanism: '释放活性氧杀灭痤疮丙酸杆菌（Cutibacterium acnes），并溶解角质、减轻炎症。不会产生细菌耐药。',
      indications: '寻常痤疮，尤其是红肿的炎性丘疹、脓疱（就是摸起来有点痛的“红痘痘”）。',
      dosage: '洁面并擦干后，取少量薄涂/点涂于红肿痘处，从每晚 1 次开始；耐受良好后可遵说明书增至每日 2 次。第一次使用建议先在下颌小范围试 2–3 天。',
      limits: '起效通常需 4–6 周；若规律使用 8–12 周仍无改善，建议皮肤科就诊。',
      sideEffects: ['干燥、脱皮、刺痛或轻度红斑', '漂白作用：会漂白彩色毛巾、枕套和衣领（建议用白色枕套）'],
      contraindications: ['对过氧化苯甲酰过敏者禁用', '避开眼周、口唇、鼻翼黏膜及皮肤破损、晒伤、湿疹处', '孕妇及哺乳期用药前先咨询医生'],
      interactions: ['与阿达帕林等维A酸类或磨砂、酸类叠加容易刺激过度：常见稳妥做法是早 BPO、晚阿达帕林（或遵皮肤科医嘱错开）'],
      tips: '2.5% 与 5% 效果接近但 2.5% 刺激更小，不必盲目追求高浓度。薄涂即可，厚敷只会脱皮更厉害。'
    },
    {
      id: 'adapalene', name: '阿达帕林凝胶 0.1%', en: 'Adapalene (Topical Retinoid)', category: '皮肤外用', tagClass: 'purple',
      group: 'none', extraGroups: ['pregnancy_contra'], route: '皮肤外用', defaultDose: '约1颗豌豆大小', defaultTimes: ['22:30'],
      tagline: '第三代外用维A酸类（维A酸类 Retinoids），改善闭口粉刺与微粉刺',
      ingredients: '阿达帕林（Adapalene）0.1%，外用维A酸类（Retinoids）',
      mechanism: '调节毛囊角化细胞分化、疏通堵塞的毛囊口，减少微粉刺形成并具一定抗炎作用。是粉刺型痤疮的一线外用药。',
      indications: '寻常型痤疮（面部、胸背部的粉刺、丘疹、脓疱），对闭口、黑头白头粉刺尤其对症。',
      dosage: '晚间洁面后等皮肤完全干爽（约 15–20 分钟），取约 1 颗豌豆大小的量（约 0.25g），均匀薄涂在整个易长痘区域——不是厚涂在一颗痘上！第 1–2 周可隔晚使用 1 次，耐受后增至每晚 1 次。',
      limits: '评估效果至少需要 8–12 周；初期 2–4 周可能出现干燥或“爆痘”波动，做好保湿，不耐受可暂停 1–2 天再减量恢复。',
      sideEffects: ['皮肤干燥、脱屑、紧绷、泛红、轻微灼热', '日光敏感性增加（更容易晒伤）'],
      contraindications: ['孕妇及备孕女性禁用！计划怀孕前请咨询医生提前停药', '哺乳期避免用于胸部，使用前应咨询医生', '严重晒伤、湿疹、皮炎或皮肤破损处禁用', '避免接触眼睛、嘴唇、鼻翼内侧黏膜'],
      interactions: ['避免同时使用磨砂膏、清洁面膜、高浓度水杨酸/果酸或高酒精爽肤水等刺激性产品'],
      tips: '薄涂全脸易长痘区 + 保湿霜打底（先保湿再涂药可降低刺激）+ 第二天严格防晒（SPF30+）。前两周建立耐受比猛涂重要。'
    },
    {
      id: 'clindamycin_gel', name: '克林霉素磷酸酯凝胶', en: 'Clindamycin Phosphate Gel', category: '皮肤外用', tagClass: 'purple',
      group: 'none', route: '皮肤外用', defaultDose: '薄涂患处', defaultTimes: ['08:30', '21:30'],
      tagline: '针对炎性痘痘的外用抗生素，不建议单独长期用',
      ingredients: '克林霉素磷酸酯（Clindamycin Phosphate，林可酰胺类抗生素）',
      mechanism: '抑制痤疮丙酸杆菌蛋白质合成，减轻局部炎症。',
      indications: '因敏感菌引起的寻常痤疮（炎性红肿丘疹、脓疱）。',
      dosage: '清洁患处后薄涂于痘痘处，常见用法为每日早晚各 1 次，或遵说明书/医嘱。',
      limits: '外用抗生素连续使用一般不超过 4 周（以说明书为准），不建议无期限用下去。',
      sideEffects: ['局部干燥、脱皮或轻度刺激', '偶见腹泻（极罕见肠道菌群影响，出现严重腹痛腹泻停用就医）'],
      contraindications: ['对克林霉素或林可霉素过敏者禁用', '有溃疡性结肠炎或抗生素相关肠炎病史者慎用'],
      interactions: ['单独长期使用容易产生细菌耐药，临床常与过氧化苯甲酰（BPO）联用以减少耐药，建议遵皮肤科医生方案'],
      tips: '如果你的“红痘痘”只是零星几颗，BPO 单用往往就够了；大面积反复炎性痤疮建议直接挂皮肤科，比自己拼抗生素方案更省心。'
    },
    {
      id: 'loratadine', name: '氯雷他定', en: 'Loratadine', category: '抗过敏', tagClass: 'blue',
      group: 'none', route: '口服', defaultDose: '10mg', defaultTimes: ['09:00'],
      tagline: '第二代抗组胺药，适合鼻痒、清涕、连续打喷嚏等过敏症状',
      ingredients: '氯雷他定（Loratadine）',
      mechanism: '长效、选择性外周 H1 受体拮抗剂，阻断组胺引起的过敏症状，不易透过血脑屏障（嗜睡较少）。',
      indications: '过敏性鼻炎（喷嚏、清涕、鼻痒鼻塞）及缓解慢性荨麻疹、瘙痒性皮肤病等过敏症状。',
      dosage: '常见 10mg/片：成人一次 1 片（10mg），一日 1 次，饭前饭后均可。',
      limits: '症状消失即可按需停用；若连续服用 2–4 周仍需控制过敏症状，建议查明过敏原。',
      sideEffects: ['嗜睡虽少见，但个体会困倦、乏力', '口干、头痛'],
      contraindications: ['对本品过敏者禁用', '严重肝功能不全者须遵医嘱减量', '孕妇、哺乳期妇女及 2 岁以下儿童须咨询医生'],
      interactions: ['服药后如感到困倦请勿驾驶', '避免大量饮酒'],
      tips: '它是抗过敏药：对“清水鼻涕+打喷嚏+眼痒”更对症；如果是发黄浓稠鼻涕伴面部胀痛或高烧，提示可能不是单纯过敏。'
    },
    {
      id: 'cetirizine', name: '盐酸西替利嗪', en: 'Cetirizine', category: '抗过敏', tagClass: 'blue',
      group: 'none', route: '口服', defaultDose: '10mg', defaultTimes: ['21:30'],
      tagline: '起效快的抗组胺药，适合荨麻疹、皮肤瘙痒与过敏性鼻炎',
      ingredients: '盐酸西替利嗪（Cetirizine Hydrochloride）',
      mechanism: '选择性 H1 受体拮抗剂，抑制组胺介导的皮肤红肿瘙痒与鼻部过敏症状。',
      indications: '季节性或常年性过敏性鼻炎、荨麻疹、由过敏原引起的瘙痒和荨麻疹样症状。',
      dosage: '成人一次 10mg（常见片剂 1 片），一日 1 次；若白天困倦明显，可固定晚间服用（遵说明书）。',
      limits: '症状控制后可停用；反复发作湿疹/荨麻疹建议皮肤科明确诱因。',
      sideEffects: ['嗜睡、困倦比氯雷他定相对多见', '口干、头晕'],
      contraindications: ['对羟嗪或哌嗪衍生物过敏者禁用', '严重肾功能不全者须遵医嘱调整剂量或延长给药间隔', '孕哺期用药遵医嘱'],
      interactions: ['避免与酒精同服（加重嗜睡）；服后不要驾驶或骑车'],
      tips: '对付风团样荨麻疹、痒感明显的皮疹较常用；若出现嘴唇/眼睑肿胀或呼吸困难，可能是血管性水肿，立即急诊。'
    },
    {
      id: 'saline_nasal', name: '生理性海水鼻腔喷雾', en: 'Isotonic Saline Nasal Spray', category: '感冒呼吸', tagClass: 'blue',
      group: 'none', route: '喷鼻', defaultDose: '每侧1–2喷', defaultTimes: ['08:00', '20:00'],
      tagline: '温和清洁湿润鼻腔，缓解鼻塞干燥、稀释鼻涕，无药物依赖',
      ingredients: '生理性海水或 0.9% 氯化钠溶液',
      mechanism: '物理冲洗湿润鼻腔黏膜，稀释黏稠分泌物，帮助排出过敏原与灰尘。',
      indications: '鼻腔干燥、鼻塞、流涕的辅助清洁护理，感冒及鼻炎日常护理均可使用。',
      dosage: '头稍前倾，喷嘴对准鼻孔外侧壁（不要猛顶鼻中隔），每侧喷 1–2 喷或按产品说明，一日数次。',
      limits: '非药物依赖性制剂，可按需日常使用。',
      sideEffects: ['喷压过猛可能引起短暂耳闷感', '水温过冷时喷鼻会不舒服（可提前放到接近室温）'],
      contraindications: ['鼻腔急性大量出血或刚做完鼻部手术时先咨询医生'],
      interactions: ['若还需用其他喷鼻药，可先用生理盐水清洁鼻腔，间隔 10–15 分钟后再喷药'],
      tips: '别和“羟甲唑啉/赛洛唑啉”等血管收缩滴鼻液混淆：后者通鼻快但连续使用不得超过 7 天，否则容易药物性鼻炎。'
    },
    {
      id: 'diclofenac_gel', name: '双氯芬酸二乙胺乳胶剂', en: 'Diclofenac Diethylamine Gel', category: '皮肤外用', tagClass: 'purple',
      group: 'nsaid_topical', route: '皮肤外用', defaultDose: '约2–4g', defaultTimes: ['09:00', '14:00', '19:00'],
      tagline: '局部颈肩腰腿酸痛的外用 NSAIDs（如扶他林乳胶剂）',
      ingredients: '双氯芬酸二乙胺（Diclofenac Diethylamine）',
      mechanism: '经皮吸收的非甾体抗炎药，抑制局部前列腺素合成，减轻软组织疼痛与炎症。',
      indications: '肌肉痛、关节痛、腰背痛，以及扭伤、拉伤、劳损引起的疼痛和软组织风湿病。',
      dosage: '取本品适量（约樱桃至核桃大小，视疼痛面积而定）均匀薄涂于患处皮肤，轻轻揉擦，一日 3–4 次。',
      limits: '连续使用一般不超过 7 天，若疼痛不缓解或加重请就医排查损伤。',
      sideEffects: ['涂药部位皮肤发红、瘙痒、干燥、皮疹或光敏反应'],
      contraindications: ['仅限完整皮肤外用，严禁涂在破损、开放性伤口、湿疹或黏膜上', '对双氯芬酸或其他 NSAIDs 过敏者禁用', '孕期（尤其孕晚期）及哺乳期须遵医嘱'],
      interactions: ['虽然外用全身吸收少，但同时口服布洛芬等同类药前，建议咨询医生或药师更稳妥'],
      tips: '刚扭伤的 48 小时内急性期以休息、冰敷（隔毛巾）为主，不要用力揉搓涂药；慢性劳损酸痛更适合热敷配合外用。'
    }
  ];

  var GUIDES = {
    mouth_blister: {
      id: 'mouth_blister', title: '口舌起泡 / 口腔溃疡', subtitle: '舌头上、口腔内壁突然起泡或长出黄白色小凹坑',
      area: 'mouth', icon: '👄', color: 'coral',
      overview: '嘴巴里的“泡”大多数不是上火那么简单，常见有三类情况：1）吃饭咬到、被烫到、鸭架骨头或硬壳划伤后的创伤性损伤；2）复发性阿弗他溃疡（俗称口疮，常熬夜、压力大、辛辣刺激后反复）；3）唇周单纯疱疹（偏嘴唇外缘、成簇小水疱）。护理和用药方向略有不同，先看下面的相似症状辨别。',
      differentials: [
        { name: '阿弗他溃疡（口疮）', clues: '长在舌头、口颊内壁；圆形/椭圆形黄白色凹面、外圈红晕，表面一般不流清水；单个或几个散在，吃饭碰到就疼。' },
        { name: '创伤/烫伤/辛辣刺激', clues: '有明确诱因（咬到、烫食、鸭架骨刺、麻辣重盐），位置正好对应受伤处；解除刺激后多在 1–2 周内愈合。' },
        { name: '单纯疱疹（口唇疱疹）', clues: '多在嘴唇外缘与皮肤交界处，一簇密集小水疱、透明或微黄，有灼热瘙痒刺痛感；破了会流水结痂，有传染性。' }
      ],
      redFlags: [
        '溃疡或水疱持续超过 2 周没有愈合趋势，或越来越大、基底变硬',
        '溃疡特别大（直径超过 1cm）、深坑、每月反复发作好几次或同时满口腔都是',
        '伴有高热不退、明显吞咽困难/流口水、说话或呼吸困难',
        '口唇疱疹蔓延到眼周，或免疫力低下（化疗、长期用免疫抑制剂等）',
        '同时反复出现生殖器溃疡、眼部红痛或全身皮疹'
      ],
      care: [
        { title: '先停掉刺激源', text: '暂停麻辣鸭货、烫食、坚果脆壳、柑橘菠萝等酸性刺激食物，戒烟酒；用软毛牙刷，避免又刮到患处。' },
        { title: '温和清洁口腔', text: '饭后用温水或淡盐水（一杯温水约 200ml 加小半勺食盐）轻轻含漱，保持患处干净，不要用手去挤破水疱。' },
        { title: '吃凉软一点、补觉', text: '温凉流质/半流质饮食（粥、蒸蛋），少吃烫的；阿弗他溃疡常与睡眠不足和压力相关，这几天尽量 23 点前睡。' }
      ],
      options: [
        { medId: 'chlorhexidine', fit: '适合：口腔溃疡、口腔黏膜破溃，想减少口腔细菌刺激时短期辅助。', note: '饭后含漱吐出即可，连用 5–7 天内；牙齿着色多为暂时现象。' },
        { medId: 'xidian', fit: '适合：口腔溃疡或咽喉炎症的局部杀菌辅助（能接受含服刺激感时）。', note: '碘过敏、甲状腺疾病患者及孕妇慎用或遵医嘱。' },
        { medId: 'xiguashuang', fit: '适合：喜欢局部清凉感、辅助缓解口舌生疮不适者。', note: '中成药局部用药，证据有限，别叠加多种喷剂。' },
        { medId: 'acyclovir_cream', fit: '仅限这种情况：嘴唇外缘皮肤上成簇小水疱（单纯疱疹），且刚起疱还在早期。', note: '再次提醒：乳膏只能抹在嘴唇外面的皮肤上，绝对不能抹进舌头或口腔里！' },
        { medId: 'ibuprofen', fit: '可选（非首选局部药）：如果溃疡痛得厉害影响吃饭睡觉，且无禁忌证，可短期按说明书口服止痛。', note: '优先局部护理；胃病患者、孕期或服用抗凝药者先咨询医生/药师。' }
      ],
      doctorText: '反复发作的顽固性口腔溃疡可挂口腔科（口腔黏膜病科）；若疑似疱疹感染伴发热可挂皮肤科或口腔科。医生可能会开具局部糖皮质激素软膏（如曲安奈德口腔软膏）等处方/专用制剂，比自行买“降火神药”更规范。',
      dept: '口腔科（口腔黏膜病方向）'
    },

    acne: {
      id: 'acne', title: '脸上长红痘痘', subtitle: '又红又肿、按着有点疼的痘痘（炎性丘疹）怎么护理',
      area: 'face', icon: '🧴', color: 'amber',
      overview: '红肿痘痘通常是毛囊口堵塞后，痤疮丙酸杆菌繁殖引发局部炎症。熬夜、压力、高糖高脂饮食在部分人身上会推波助澜，但核心机制在毛囊本身。护肤和外用 OTC 药能解决大部分轻度到中度红痘，关键是“给够起效时间”和“建立耐受”，而不是今天长一颗明天挤一颗。',
      differentials: [
        { name: '炎性丘疹/脓疱（红痘痘）', clues: '红色凸起、中心有时有白点，按压痛；适合过氧化苯甲酰（BPO）等抗炎抗菌外用方案。' },
        { name: '闭口粉刺 / 黑头白头', clues: '肤色或肤色微白的小颗粒，不红不痛；更适合阿达帕林（晚间薄涂整个易长区域）+ 温和清洁。' },
        { name: '结节囊肿型痤疮', clues: '又大又深、很硬很痛、鼓包很久不冒头或反复留疤；外用药往往不够，尽早看皮肤科。' }
      ],
      redFlags: [
        '大面积深部结节、囊肿，或已经开始留痘坑、增生性疤痕',
        '突然爆发全脸重度红肿痤疮，伴发热或关节痛',
        '眼周/面中部三角区红肿迅速扩散、面部肿胀发热',
        '痘痘突然剧烈加重并伴月经明显紊乱、多毛或脱发（需排查激素相关问题）'
      ],
      care: [
        { title: '温和清洁，别搓盘子', text: '早晚各一次氨基酸类温和洁面即可，水温微温；一天洗好几次或用磨砂膏猛搓，只会刺激出油和加重炎症。' },
        { title: '绝对别用手挤', text: '挤压会把炎症往深处推，留下痘印痘坑；鼻根到两侧口角连线形成的“危险三角区”感染风险更高。' },
        { title: '保湿防晒与枕巾卫生', text: '用标注“非致痘/清爽型”的保湿乳和防晒（不防晒痘印会更深更久）；每周换洗枕套，运动后及时洗脸。' }
      ],
      options: [
        { medId: 'bpo', fit: '首选参考之一：以红肿炎性痘为主（就是你说的脸上红痘痘）。杀灭痤疮丙酸杆菌、减轻炎症且无耐药。', note: '晚间从每天 1 次小量开始，避开眼周嘴周，注意会漂白枕套。' },
        { medId: 'adapalene', fit: '首选参考之一：闭口粉刺、黑头多，或红痘反复在同一区域长，需要疏通毛孔长期调理。', note: '夜间薄涂易长区域而非只点一颗；需 8–12 周坚持；孕期/备孕绝对禁用！' },
        { medId: 'clindamycin_gel', fit: '备选参考：炎性红痘，常与过氧化苯甲酰在医生指导下联用。', note: '抗生素类外用药，不建议自己单独连用超过 4 周。' }
      ],
      doctorText: '不建议自行购买口服抗生素（如多西环素、米诺环素）或口服异维A酸，这些都属于处方药，需医生评估肝肾功能、血脂及致畸风险（异维A酸致畸性极强，育龄期须严格避孕管理）。',
      dept: '皮肤科'
    },

    cold_fever: {
      id: 'cold_fever', title: '着凉感冒 / 鼻塞发热', subtitle: '办公室椅睡着后鼻塞、怕冷、头疼，接下来怎么应对',
      area: 'nose', icon: '🤧', color: 'blue',
      overview: '科学角度补充一句：普通感冒的直接原因是病毒感染，单纯“受凉”本身不一定直接致病，但受凉、熬夜疲劳、免疫力波动和暴露在有病毒的环境叠加时，确实更容易出现鼻塞、畏寒、酸痛这些感冒样表现。普通感冒大多自限（7–10 天好转），用药目标是“舒服一点”，而不是把病程强行压掉。',
      differentials: [
        { name: '普通病毒性感冒', clues: '清水鼻涕逐渐变稠、鼻塞、打喷嚏、嗓子轻微不舒服，低热或不发热，5–7 天慢慢好。' },
        { name: '流感倾向', clues: '突然高热（39℃ 左右）、明显的全身肌肉酸痛、乏力头痛重于呼吸道症状；发病 48 小时内就医评估抗病毒效果最好。' },
        { name: '过敏性鼻炎（非感冒）', clues: '一接触尘螨花粉就连续打十几个喷嚏、清水鼻涕止不住、鼻痒眼痒，通常不发烧，可反复数周。' }
      ],
      redFlags: [
        '体温 ≥ 39.5℃ 持续不退，或发热超过 3 天没有好转趋势',
        '出现呼吸困难、胸痛胸闷、咳血、意识模糊或严重脱水',
        '严重咽痛伴一侧扁桃体明显肿大、张口困难或流口水',
        '症状好转后突然再次加重（双峰热），或流涕超过 10 天仍无好转',
        '本身有哮喘、慢阻肺、严重心脏病、免疫低下，或为孕期、高龄老人出现明显症状'
      ],
      care: [
        { title: '保暖休息是第一位的', text: '在椅子上睡着后先离开风口、换下潮湿或冰冷衣物，喝温热水，保证连续睡眠；加班硬扛往往拖长病程。' },
        { title: '盐水喷鼻缓解鼻塞', text: '生理盐水喷鼻或洗鼻能物理稀释鼻涕、缓解鼻塞，没有药物依赖性，大人小孩（按产品适用年龄）都可安心用。' },
        { title: '监测体温，不盲目混药', text: '每 4–6 小时量一次体温并记下来；普通感冒多病毒引起，抗生素（阿莫西林、头孢等）对病毒无效，别自行吃抗生素。' }
      ],
      options: [
        { medId: 'acetaminophen', fit: '发烧或头痛咽痛难受时的退热镇痛参考之一。胃不好或不能用布洛芬的人常优先选它。', note: '一天不超过 4 次（自行用药建议 ≤2g/天）；绝对不能和复方感冒灵/泰诺感冒片一起吃！' },
        { medId: 'ibuprofen', fit: '发烧、头痛或肌肉酸痛时的退热镇痛参考之二。', note: '饭后服，间隔 4–6 小时；胃溃疡出血史、肾病、孕晚期等禁用。' },
        { medId: 'saline_nasal', fit: '鼻塞、鼻腔干痛、鼻涕黏稠时的温和物理护理，可与退热药搭配。', note: '温和无依赖，随时可用。' },
        { medId: 'compound_cold', fit: '同时有发热头痛 + 鼻塞流涕多种感冒症状、且白天不需要开车时，可考虑单方对症之外的一种复方制剂。', note: '已含对乙酰氨基酚和氯苯那敏：吃了它就绝对别再加泰诺/必理通，且会犯困勿开车！' },
        { medId: 'loratadine', fit: '如果主要是清水鼻涕狂流、连续打喷嚏、鼻痒眼痒，且感冒不像（不发烧），可能是过敏。', note: '抗过敏药对过敏症状更有针对性。' }
      ],
      doctorText: '若怀疑流感或新冠，尤其家中有老人小孩或高危人群，可就医做病原检测；流感在起病 48 小时内遵医嘱用抗病毒药（如奥司他韦，处方）获益更明显。',
      dept: '呼吸内科 / 发热门诊（或全科门诊）'
    },

    throat: {
      id: 'throat', title: '咽喉干痛 / 嗓子不舒服', subtitle: '吃辣熬夜后的嗓子干痛、异物感或吞咽痛',
      area: 'throat', icon: '🍵', color: 'teal',
      overview: '咽喉痛多数来自病毒感染、辛辣食物/烟酒刺激、空气干燥或用嗓过度；细菌感染（如 A 组链球菌）只占一部分，通常表现为突发高热、扁桃体红肿或有脓性分泌物、颈部淋巴结痛，且往往没有咳嗽流涕。',
      differentials: [
        { name: '刺激/病毒性咽炎', clues: '嗓子干、痒、灼痛，常伴鼻塞流涕或咳嗽，吃了麻辣重盐食物或熬夜后明显。' },
        { name: '细菌性扁桃体炎可能', clues: '突发高热、吞咽剧痛、扁桃体上见白色脓点、口臭明显、反而不怎么流鼻涕咳嗽——建议就医做咽拭子检查。' }
      ],
      redFlags: [
        '呼吸困难、吸气有尖锐喘鸣声、口水咽不下去只能往外流',
        '说话含糊像“含着热土豆”、单侧咽喉剧烈肿胀或张口困难（警惕扁桃体周围脓肿）',
        '高热超过 39℃ 且 3 天不退，或咽痛超过 1 周不缓解',
        '痰中带血、颈部出现硬块或不明原因消瘦'
      ],
      care: [
        { title: '温盐水漱口与温水润喉', text: '淡盐水早晚及饭后漱口（吐出）；少量多次喝温水，室内开空调可放加湿器防干燥。' },
        { title: '减少刺激、让嗓子休息', text: '暂停辛辣烧烤、酒精和冰饮，少大声喊叫或长时间说话；1 岁以上成人可喝一点温蜂蜜水舒缓刺激。' }
      ],
      options: [
        { medId: 'xidian', fit: '咽喉肿痛、黏膜炎症局部辅助杀菌含服。', note: '碘过敏和甲状腺疾病患者慎用。' },
        { medId: 'acetaminophen', fit: '咽痛明显影响吞咽时的短期镇痛参考。', note: '注意勿与复方感冒药重复。' },
        { medId: 'ibuprofen', fit: '咽喉肿痛伴发热或吞咽疼痛较明显的短期抗炎镇痛参考。', note: '饭后服，留意胃部禁忌。' }
      ],
      doctorText: '若怀疑细菌性咽炎/扁桃体炎，需要医生检查甚至咽拭子确认后才开具抗生素，并完成完整疗程；不要自己吃两天阿莫西林感觉好了就停。',
      dept: '耳鼻喉科'
    },

    indigestion: {
      id: 'indigestion', title: '胃胀 / 积食不消化', subtitle: '一顿吃撑、油腻宵夜后的上腹胀满、嗳气打饱嗝',
      area: 'stomach', icon: '🍲', color: 'amber',
      overview: '一次性进食过多、过于油腻或进食太快，会让胃排空变慢，出现饱胀、嗳气、早饱感。偶尔一次多半通过调整饮食就能恢复；频繁餐后腹胀还要考虑功能性消化不良或胃食管反流等问题。',
      differentials: [
        { name: '单纯吃多了 / 功能性积食', clues: '明确发生在暴食、油腻餐后，上腹发胀、打酸嗝、不想再吃，活动后稍微舒服些。' },
        { name: '胃食管反流 / 胃酸刺激', clues: '饭后或躺下时烧心、反酸水到喉咙、胸骨后烧灼感，和单纯“积食”不太一样，促消化药帮助有限。' },
        { name: '急性胰腺炎/胆绞痛警示', clues: '暴食大量高脂食物 + 饮酒后突发剧烈持续上腹痛（可向后背放射）、频繁呕吐——这是急症，不能当积食！' }
      ],
      redFlags: [
        '突发剧烈、持续或逐渐加重的上腹/右上腹疼痛，尤其伴腰背部放射痛',
        '呕血、咖啡渣样呕吐物或黑色柏油样大便',
        '反复呕吐无法进食进水、腹部明显胀硬压痛',
        '不明原因体重下降、吞咽困难、持续贫血或黄疸'
      ],
      care: [
        { title: '给胃“减负”的一餐', text: '下一餐少吃或暂停油腻，改温热的粥、软面条、蔬菜；避免碳酸饮料和酒。' },
        { title: '餐后散步别躺平', text: '饭后慢走 15–20 分钟促进胃肠蠕动；睡前 3 小时尽量不进食，饭后立刻葛优躺容易反酸。' }
      ],
      options: [
        { medId: 'jianwei', fit: '就是这种情况：吃得过饱、油腻后的轻度食积、脘腹胀满、嗳腐酸臭。', note: '成人常见 0.8g 规格一次 3 片一日 3 次嚼服；先看你的药盒每片克数！' },
        { medId: 'ors', fit: '如果伴随呕吐腹泻造成轻度脱水时用于补充液体电解质（非促消化药）。', note: '按袋上标注水量严格冲调。' }
      ],
      doctorText: '长期反复餐后饱胀、早饱（吃一点就饱），建议消化内科评估幽门螺杆菌感染或胃动力/黏膜问题，而不是长期靠健胃消食片“压着”。',
      dept: '消化内科'
    },

    diarrhea: {
      id: 'diarrhea', title: '腹泻 / 肚子不舒服', subtitle: '吃坏东西或生冷刺激后拉肚子，先防脱水再谈止泻',
      area: 'gut', icon: '🚽', color: 'amber',
      overview: '急性腹泻多数是胃肠道感染或食物刺激引起，身体通过排便排出病原。自行乱用抗生素反而可能扰乱菌群、掩盖病情；对成人轻中度急性腹泻，最重要的是口服补液盐（ORS）预防脱水，蒙脱石散可作为辅助。',
      differentials: [
        { name: '水样泻（分泌性/渗透性为主）', clues: '多次稀水便、无明显脓血，常见于病毒感染或食物不耐受，防脱水最重要。' },
        { name: '侵袭性肠炎可能（血便/高热）', clues: '黏液脓血便、里急后重（总想拉又拉不干净）、高烧或剧烈腹痛——需要就医检查大便常规和病原。' }
      ],
      redFlags: [
        '大便带鲜血或呈柏油样黑便，或拉出大量黏液脓液',
        '高热 ≥ 38.5–39℃ 伴寒战或剧烈腹痛',
        '明显脱水表现：尿量显著减少/超过 8 小时无尿、口干极度口渴、头晕站立眼前发黑、精神萎靡',
        '腹泻持续超过 48–72 小时无缓解，或伴频繁呕吐完全无法补水',
        '孕妇、老人、婴幼儿或有严重基础病者出现中重度腹泻'
      ],
      care: [
        { title: '口服补液盐少量多次喝', text: '严格按 ORS III 说明书水量冲调（常见 1 袋兑 250ml 温开水），每隔 5–10 分钟喝几口。' },
        { title: '清淡饮食，不用完全禁食', text: '能吃就少量吃米粥、软饭、面条、馒头、香蕉等；暂停乳制品（部分人暂时性乳糖不耐）、油腻辛辣和酒。' }
      ],
      options: [
        { medId: 'ors', fit: '首选基础参考：只要拉肚子次数多，补液防脱水永远排在第一位。', note: '按比例冲水，不要加糖或牛奶。' },
        { medId: 'smectite', fit: '水样腹泻次数较多时的辅助止泻参考（吸附肠道毒素和水分）。', note: '与其他口服药间隔至少 1–2 小时；大便成形即可考虑停，便秘者减量或停用。' }
      ],
      doctorText: '出现血便、高热或严重脱水请直接就医肠道门诊/急诊，医生可能会查血常规和大便常规后再决定是否需要抗生素。',
      dept: '消化内科 / 肠道门诊'
    },

    allergy: {
      id: 'allergy', title: '打喷嚏鼻痒 / 皮肤过敏', subtitle: '接触粉尘花粉后喷嚏鼻涕，或皮肤发痒起风团',
      area: 'nose', icon: '🌼', color: 'blue',
      overview: '过敏性症状是免疫系统把花粉、尘螨、动物皮屑等当成“敌人”释放组胺引起的。第二代抗组胺药（如氯雷他定、西替利嗪）是治疗过敏的一线 OTC 药物，缓解喷嚏、清涕和皮肤瘙痒风团效果明确。',
      differentials: [
        { name: '过敏性鼻炎', clues: '阵发性连续打喷嚏、大量清水涕、鼻痒眼痒，遇到打扫灰尘、换床单、花粉季就发作，一般不发烧。' },
        { name: '荨麻疹（风团）', clues: '皮肤突然冒出一批很痒的红色或肤色风团，单个通常 24 小时内自行消退换地方再长。' },
        { name: '急性严重过敏反应警示', clues: '嘴唇/舌头/眼睑迅速肿胀、声音嘶哑、喉咙发紧、喘息呼吸困难或头晕血压下降——立即拨打 120！' }
      ],
      redFlags: [
        '嘴唇、舌头、咽喉肿胀，声音嘶哑或呼吸困难、胸闷气喘（立即急诊/120）',
        '皮疹迅速蔓延全身并伴发热、头晕快晕倒或腹痛呕吐',
        '哮喘患者出现喘息发作或峰流速明显下降'
      ],
      care: [
        { title: '脱离过敏原 + 物理清洁', text: '关窗避开花粉高峰、戴口罩、清洗鼻腔（生理盐水喷鼻）；皮肤瘙痒处用清水轻洗、冷毛巾湿敷止痒。' },
        { title: '环境除螨与保湿', text: '床单被套 55℃ 以上热水洗并暴晒/烘干，用除螨吸尘器清理床垫灰尘；皮肤干燥湿疹倾向者厚涂无香保湿霜。' }
      ],
      options: [
        { medId: 'loratadine', fit: '白天要上班/开车，希望嗜睡副作用尽量小的鼻部过敏或皮肤痒症状。', note: '10mg 一日 1 次；仍有极少个体嗜睡，初次服观察反应。' },
        { medId: 'cetirizine', fit: '荨麻疹风团、皮肤瘙痒或过敏性鼻炎，对困倦不敏感或晚上服用。', note: '10mg 一日 1 次；服药期间忌酒、困倦勿驾驶。' },
        { medId: 'saline_nasal', fit: '鼻部症状的物理辅助清洁，可以叠加在抗组胺药之外。', note: '非药物制剂，温和无依赖。' }
      ],
      doctorText: '反复发作影响睡眠的鼻炎可就诊耳鼻喉科或变态反应科（过敏科）做过敏原检测，评估是否需要鼻用激素喷剂或脱敏治疗。',
      dept: '变态反应科 / 皮肤科 / 耳鼻喉科'
    },

    muscle_ache: {
      id: 'muscle_ache', title: '颈肩腰酸 / 肌肉酸痛', subtitle: '办公室椅子睡醒脖子僵、久坐腰酸或运动后酸痛',
      area: 'body', icon: '💪', color: 'teal',
      overview: '趴在工位或歪在椅子上睡觉醒来脖子转不动，通常是颈部肌肉长时间被动牵拉导致的痉挛性疼痛（落枕样表现），受凉也会让肌肉紧张雪上加霜。多数肌肉源性酸痛在几天到 1–2 周内恢复。',
      differentials: [
        { name: '肌肉劳损 / 落枕', clues: '局部按压酸胀、某方向转头或弯腰牵扯痛，热敷和休息后舒服一些，没有手脚麻木。' },
        { name: '神经受压可能', clues: '疼痛沿手臂或腿往下串、伴手指/脚趾麻木无力、放电感——不像是纯肌肉问题，建议骨科/脊柱外科评估。' }
      ],
      redFlags: [
        '外伤撞击后出现剧烈疼痛、活动受限或肢体变形',
        '伴手脚麻木、无力加重、走路不稳，或大小便功能异常（警惕马尾神经受压，立即急诊）',
        '发热伴颈项僵硬强直、剧烈头痛（警惕脑膜炎可能，立即就医）',
        '胸痛压榨感向左肩背/下颌放射（警惕心脏问题，立即急诊，不要当肌肉痛处理）'
      ],
      care: [
        { title: '热毛巾/热水袋热敷', text: '非急性扭伤情况下（或睡醒落枕 24–48 小时后），40℃ 左右热敷 15–20 分钟促进血液循环放松肌肉。' },
        { title: '温和拉伸与姿势调整', text: '缓慢活动颈肩到不痛的范围，不要暴力掰脖子“咔哒”响；调整电脑屏幕与视线平齐，每 45 分钟起身活动。' }
      ],
      options: [
        { medId: 'diclofenac_gel', fit: '局部颈肩、腰背肌肉酸痛的外用抗炎止痛参考。', note: '只涂完整皮肤，一日 3–4 次；急性扭伤 48 小时内先冰敷别揉搓。' },
        { medId: 'ibuprofen', fit: '疼痛影响睡眠或活动且局部外用药不够时的短期口服参考。', note: '严格间隔 4–6 小时，注意胃病、肾病等禁忌；别与其他口服止痛药乱叠。' }
      ],
      doctorText: '持续超过 2 周仍不缓解，或反复落枕、伴上肢麻木，建议骨科或康复医学科就诊，必要时做影像学或康复理疗。',
      dept: '骨科 / 康复医学科'
    }
  };

  /* 成人常见用药相互作用与叠加风险规则（用于前端自检提示） */
  var SAFETY_RULES = [
    {
      type: 'group', group: 'acetaminophen', level: 'danger',
      title: '对乙酰氨基酚重复用药风险',
      text: '你同时在用或近期记录了多个含“对乙酰氨基酚”的药物（如泰诺/必理通、感冒灵、泰诺感冒片等）。重复叠加会导致对乙酰氨基酚超量，严重时可致急性肝衰竭。请核对所有药盒成分表，只保留一种含该成分的药，除非医生明确交代。'
    },
    {
      type: 'group', group: 'nsaid', level: 'danger',
      title: '多种口服 NSAIDs 叠加风险',
      text: '布洛芬与其他口服非甾体抗炎药（如萘普生、双氯芬酸口服片等）叠加不会增加疗效，却会明显增加胃出血、溃疡和肾损伤风险。解热镇痛药选一种按说明书用即可。'
    },
    {
      type: 'pair', groupA: 'nsaid', groupB: 'nsaid_topical', level: 'warn',
      title: '口服 + 外用同类抗炎药',
      text: '你同时在使用口服布洛芬和外用双氯芬酸（同属 NSAIDs）。虽然外用吸收较少，若大面积长期使用仍可能叠加不良反应，建议咨询医生或药师。'
    },
    {
      type: 'single', group: 'adsorbent', level: 'info',
      title: '蒙脱石散需要“错开吃”',
      text: '你近期有用蒙脱石散：它会吸附同时吃进去的其他药物影响吸收，与其他任何口服药请间隔至少 1–2 小时。'
    },
    {
      type: 'pair', groupA: 'sedating_antihistamine', groupB: 'any', level: 'info',
      title: '含氯苯那敏药物注意嗜睡',
      text: '复方感冒灵等含氯苯那敏的药物可能引起明显嗜睡，服后请勿驾驶或骑车，忌酒，避免与其他助眠/镇静药同用。'
    }
  ];

  /* 生成与用户真实场景呼应的演示数据（全部标记 isDemo，可一键清除） */
  function buildSeedData() {
    var now = new Date();
    function atOffset(daysAgo, hour, minute) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, minute, 0, 0);
      return d.toISOString();
    }
    function dateStr(daysAgo) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return d.getFullYear() + '-' + m + '-' + day;
    }

    var triggers = [
      {
        id: 'seed_t1', isDemo: true, title: '一次性吃了两盒周黑鸭鸭架（麻辣重盐）', category: '饮食',
        time: atOffset(2, 19, 20), intensity: 4, tags: ['辛辣', '高盐', '一次性过量'],
        detail: '晚上追剧把两盒鸭架都吃光了，味道又麻又辣，吃完只喝了几口水', note: '以后宵夜最多一盒，配足温水'
      },
      {
        id: 'seed_t2', isDemo: true, title: '在办公室的椅子上睡着了（未盖外套、空调直吹）', category: '睡眠与环境',
        time: atOffset(3, 13, 50), intensity: 3, tags: ['受凉', '温差', '姿势不良'],
        detail: '中午赶方案太累，歪在办公椅上睡了近 1 小时，空调正对着肩膀吹，脖子也僵', note: '办公室备一件薄外套，尽量躺折叠床'
      },
      {
        id: 'seed_t3', isDemo: true, title: '熬夜到凌晨 1 点后入睡', category: '作息疲劳',
        time: atOffset(6, 1, 20), intensity: 4, tags: ['熬夜', '睡眠不足'], detail: '改汇报材料改到一点多', note: ''
      }
    ];

    var symptoms = [
      {
        id: 'seed_s1', isDemo: true, symptomId: 'mouth_ulcer', name: '口舌起泡 / 口腔溃疡', short: '舌头起泡', area: 'mouth',
        time: atOffset(1, 9, 10), severity: 5, triggerIds: ['seed_t1'],
        status: 'improving', durationHours: null, tags: [],
        note: '舌尖右侧起了一个挺大的泡，喝水和碰咸味的时候刺痛，已清淡饮食', medsUsed: ['复方氯己定含漱液']
      },
      {
        id: 'seed_s2', isDemo: true, symptomId: 'cold_nose', name: '鼻塞流涕 / 着凉感冒', short: '鼻塞着凉', area: 'nose',
        time: atOffset(3, 20, 40), severity: 3, triggerIds: ['seed_t2'],
        status: 'improving', durationHours: null, tags: [],
        note: '傍晚开始鼻塞、喉咙干痒、有点怕冷，没有发烧（体温 36.8℃）', medsUsed: ['生理性海水鼻腔喷雾']
      },
      {
        id: 'seed_s3', isDemo: true, symptomId: 'acne_red', name: '脸上红肿痘痘', short: '下巴红肿痘', area: 'face',
        time: atOffset(5, 9, 0), severity: 4, triggerIds: ['seed_t3'],
        status: 'ongoing', durationHours: null, tags: [],
        note: '下巴冒了两颗红肿痘，按压有点疼，没有挤', medsUsed: ['阿达帕林凝胶 0.1%']
      },
      {
        id: 'seed_s4', isDemo: true, symptomId: 'sore_throat', name: '咽喉干痛 / 嗓子哑', short: '咽喉干痛', area: 'throat',
        time: atOffset(3, 21, 10), severity: 3, triggerIds: ['seed_t2'],
        status: 'resolved', durationHours: 36,
        note: '和鼻塞一起出现的嗓子干，喝温水多休息后好了', medsUsed: []
      }
    ];

    var meds = [
      {
        id: 'seed_m1', isDemo: true, medId: 'chlorhexidine', name: '复方氯己定含漱液', dose: '10ml', route: '含漱',
        frequencyText: '每日 2 次（早晚刷牙后）', times: ['08:00', '20:00'],
        startDate: dateStr(1), courseDays: 5, status: 'active', stock: 1,
        purpose: '缓解舌头起泡（口腔溃疡辅助护理）', symptomId: 'mouth_ulcer',
        note: '含漱 1–2 分钟后吐出，绝不吞咽；刷牙后间隔半小时用', guideNote: '连用不超过 5–7 天'
      },
      {
        id: 'seed_m2', isDemo: true, medId: 'adapalene', name: '阿达帕林凝胶 0.1%', dose: '约1颗豌豆大小', route: '皮肤外用',
        frequencyText: '每晚 1 次薄涂', times: ['22:30'],
        startDate: dateStr(4), courseDays: 56, status: 'active', stock: 1,
        purpose: '改善下巴红肿痘与粉刺', symptomId: 'acne_red',
        note: '洁面等 15 分钟干透后薄涂，配合保湿乳，白天防晒；孕期禁用', guideNote: '8–12 周评估效果'
      }
    ];

    var medLogs = [
      { id: 'seed_l1', isDemo: true, planId: 'seed_m1', slotTime: '08:00', medId: 'chlorhexidine', name: '复方氯己定含漱液', doseText: '10ml', route: '含漱', time: atOffset(0, 8, 5), reason: '口舌起泡护理', effect: '刚服用', sideEffect: '', note: '无吞咽，含漱后 30 分钟未喝水' },
      { id: 'seed_l2', isDemo: true, planId: 'seed_m2', medId: 'adapalene', name: '阿达帕林凝胶 0.1%', doseText: '豌豆大小薄涂', route: '皮肤外用', time: atOffset(1, 22, 35), reason: '下巴红肿痘', effect: '部分缓解', sideEffect: '', note: '涂后轻微干燥，叠加了保湿乳' },
      { id: 'seed_l3', isDemo: true, planId: '', medId: 'ibuprofen', name: '布洛芬', doseText: '0.2g（1粒/片）', route: '口服', time: atOffset(2, 21, 40), reason: '吹空调后头胀痛', effect: '有效', sideEffect: '无', note: '饭后半小时服用，睡了一觉后缓解' },
      { id: 'seed_l4', isDemo: true, planId: '', medId: 'jianwei', name: '健胃消食片', doseText: '3片（0.8g/片）', route: '口服', time: atOffset(2, 20, 40), reason: '两盒鸭架吃太撑、胃胀嗳气', effect: '部分缓解', sideEffect: '无', note: '嚼服，之后出门慢走了 20 分钟' },
      { id: 'seed_l5', isDemo: true, planId: 'seed_m2', medId: 'adapalene', name: '阿达帕林凝胶 0.1%', doseText: '豌豆大小薄涂', route: '皮肤外用', time: atOffset(2, 22, 30), reason: '下巴红肿痘', effect: '刚服用', sideEffect: '', note: '' }
    ];

    var sleepPresets = [
      [0, '23:35', '07:20', 3, 1, 1, '安静状态', 3, 3],
      [1, '23:20', '07:10', 4, 1, 0, '无', 2, 4],
      [2, '01:05', '07:30', 2, 3, 2, '紧张压力大', 4, 2],
      [3, '00:40', '07:25', 3, 2, 1, '安静状态', 3, 3],
      [4, '23:50', '07:40', 4, 0, 0, '无', 2, 4],
      [5, '23:15', '07:30', 4, 0, 0, '无', 2, 4],
      [6, '00:15', '07:15', 3, 2, 1, '安静状态', 3, 3],
      [7, '23:45', '07:20', 4, 1, 0, '无', 3, 4],
      [8, '01:25', '07:05', 2, 3, 2, '夜间睡眠', 4, 2],
      [9, '23:55', '07:10', 3, 2, 1, '紧张压力大', 3, 3],
      [10, '23:30', '07:25', 4, 1, 0, '无', 2, 4],
      [11, '23:10', '07:00', 4, 0, 0, '无', 2, 4],
      [12, '00:20', '07:30', 3, 2, 1, '安静状态', 3, 3],
      [13, '23:40', '07:15', 4, 1, 0, '无', 2, 4]
    ];
    var notes = {
      0: '昨晚恢复得还行，舌头上的泡没怎么加重',
      2: '周黑鸭吃撑那晚睡得很浅，胃里胀，手心也有点汗',
      3: '前晚在椅子上没休息好，白天鼻塞明显',
      8: '赶材料又熬夜，半夜热醒，手心出汗明显'
    };
    var dailyLogs = sleepPresets.map(function (r) {
      var parts = r[1].split(':').map(Number);
      var wparts = r[2].split(':').map(Number);
      var startMin = parts[0] * 60 + parts[1];
      var endMin = wparts[0] * 60 + wparts[1];
      var dur = endMin - startMin;
      if (dur <= 0) dur += 24 * 60;
      return {
        isDemo: true, date: dateStr(r[0]), bedtime: r[1], wakeTime: r[2], durationMin: dur,
        sleepQuality: r[3], awakenings: r[4], napMin: 0,
        palmSweat: r[5], sweatScene: r[6], stress: r[7], mood: r[8],
        note: notes[r[0]] || ''
      };
    });

    return { triggers: triggers, symptoms: symptoms, meds: meds, medLogs: medLogs, dailyLogs: dailyLogs };
  }

  window.ZY_DATA = {
    TRIGGER_CATEGORIES: TRIGGER_CATEGORIES,
    TRIGGER_PRESETS: TRIGGER_PRESETS,
    BODY_AREAS: BODY_AREAS,
    SYMPTOM_CATALOG: SYMPTOM_CATALOG,
    MED_LIBRARY: MED_LIBRARY,
    GUIDES: GUIDES,
    SAFETY_RULES: SAFETY_RULES,
    buildSeedData: buildSeedData
  };
})();
