import { AIAssessment, ComplaintCategory, ComplaintPriority, Complaint } from '@/types';

// System knowledge base for verified department mappings
export const DEPARTMENT_MAPPINGS: Record<string, {
  name: string;
  departmentId: string;
  code: string;
  category: ComplaintCategory;
  defaultPriority: ComplaintPriority;
  keywords: string[];
  keywordsTe: string[];
}> = {
  water: {
    name: 'Hyderabad Metropolitan Water Supply & Sewerage Board',
    departmentId: 'dept-hmwssb',
    code: 'HMWSSB',
    category: 'Water Supply',
    defaultPriority: 'high',
    keywords: ['water', 'drinking water', 'tap', 'pipeline', 'tanker', 'manjeera', 'burst pipe', 'low pressure', 'borewell', 'water supply'],
    keywordsTe: ['నీరు', 'తాగునీరు', 'మంచినీళ్ళు', 'పైపు', 'ట్యాంకర్', 'నీటి సరఫరా', 'నల్లా', 'లీకేజ్'],
  },
  sanitation: {
    name: 'Greater Hyderabad Municipal Corporation',
    departmentId: 'dept-ghmc',
    code: 'GHMC',
    category: 'Sanitation & Solid Waste',
    defaultPriority: 'medium',
    keywords: ['garbage', 'waste', 'trash', 'dump', 'sweeping', 'cleanliness', 'dead animal', 'mosquito', 'fogging', 'dustbin', 'smell'],
    keywordsTe: ['చెత్త', 'చెత్తకుండీ', 'పారిశుధ్యం', 'దుర్వాసన', 'దోమలు', 'పరిశుభ్రత', 'మురుగు'],
  },
  roads: {
    name: 'Greater Hyderabad Municipal Corporation',
    departmentId: 'dept-ghmc',
    code: 'GHMC',
    category: 'Roads & Infrastructure',
    defaultPriority: 'high',
    keywords: ['road', 'pothole', 'crater', 'asphalt', 'divider', 'footpath', 'traffic light', 'flyover', 'accident', 'speed breaker'],
    keywordsTe: ['రోడ్డు', 'గుంత', 'గుంతలు', 'రోడ్లు', 'ఫుట్‌పాత్', 'ప్రమాదం', 'వంతెన'],
  },
  electricity: {
    name: 'Telangana Southern Power Distribution Company',
    departmentId: 'dept-tsspdcl',
    code: 'TSSPDCL',
    category: 'Electricity & Power',
    defaultPriority: 'high',
    keywords: ['electricity', 'power', 'current', 'blackout', 'transformer', 'voltage', 'spark', 'electric pole', 'wire hanging', 'meter'],
    keywordsTe: ['విద్యుత్', 'కరెంట్', 'ట్రాన్స్‌ఫార్మర్', 'వోల్టేజ్', 'పోల్', 'వైరు', 'కరెంటు కోత'],
  },
  drainage: {
    name: 'Greater Hyderabad Municipal Corporation',
    departmentId: 'dept-ghmc',
    code: 'GHMC',
    category: 'Drainage & Sewerage',
    defaultPriority: 'high',
    keywords: ['drainage', 'sewerage', 'manhole', 'overflow', 'gutter', 'drain', 'choked', 'stagnant water'],
    keywordsTe: ['డ్రైనేజీ', 'మురుగు కాలువ', 'మ్యాన్‌హోల్', 'కాలువ', 'వరద నీరు'],
  },
  health: {
    name: 'Public Health & Family Welfare Department',
    departmentId: 'dept-health',
    code: 'PHFW',
    category: 'Public Health & Hospitals',
    defaultPriority: 'critical',
    keywords: ['hospital', 'doctor', 'medicine', 'phc', 'aarogyasri', 'ambulance', 'injection', 'fever', 'clinic', 'tablet'],
    keywordsTe: ['ఆసుపత్రి', 'డాక్టర్', 'మందులు', 'ఆరోగ్యశ్రీ', 'వైద్యం', 'జ్వరం', 'ఆరోగ్యం'],
  },
  scholarship: {
    name: 'Higher & School Education (ePASS Scholarships)',
    departmentId: 'dept-education',
    code: 'EDU-EPASS',
    category: 'Education & Scholarships',
    defaultPriority: 'medium',
    keywords: ['scholarship', 'epass', 'fee reimbursement', 'college fee', 'hall ticket', 'student', 'welfare officer'],
    keywordsTe: ['స్కాలర్‌షిప్', 'ఫీజు రీయింబర్స్‌మెంట్', 'ఈపాస్', 'విద్యార్థి', 'చదువు', 'హాస్టల్'],
  },
  revenue: {
    name: 'Revenue & Land Administration (Bhu Bharati / Dharani)',
    departmentId: 'dept-revenue',
    code: 'REV-DL',
    category: 'Land Records & Revenue',
    defaultPriority: 'medium',
    keywords: ['land', 'dharani', 'bhu bharati', 'passbook', 'mutation', 'pattadar', 'survey number', 'tahsildar', 'encumbrance', 'registration'],
    keywordsTe: ['భూమి', 'ధరణి', 'పాస్‌బుక్', 'మ్యుటేషన్', 'సర్వే నంబర్', 'రిజిస్ట్రేషన్', 'తహశీల్దార్'],
  },
  transport: {
    name: 'Telangana State Road Transport Corporation',
    departmentId: 'dept-tsrtc',
    code: 'TSRTC',
    category: 'Public Transport',
    defaultPriority: 'low',
    keywords: ['bus', 'rtc', 'tsrtc', 'bus stop', 'conductor', 'bus route', 'bus pass', 'driver'],
    keywordsTe: ['బస్సు', 'ఆర్టీసీ', 'రూట్', 'బస్సు పాస్', 'స్టాప్'],
  },
  police: {
    name: 'Telangana State Police Department',
    departmentId: 'dept-police',
    code: 'TSPOLICE',
    category: 'Police & Public Safety',
    defaultPriority: 'critical',
    keywords: ['police', 'crime', 'theft', 'harassment', 'safety', 'accident', 'sos', 'traffic jam', 'signal', 'fight'],
    keywordsTe: ['పోలీస్', 'దొంగతనం', 'రక్షణ', 'వేధింపులు', 'నేరం', 'ట్రాఫిక్'],
  },
};

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  contentTe?: string;
  timestamp: string;
  draftComplaint?: Partial<Complaint>;
  suggestedAction?: 'submit_complaint' | 'view_service' | 'request_info';
  serviceLink?: string;
}

// Check for duplicates among existing complaints
export function checkDuplicateComplaints(
  text: string,
  existingComplaints: Complaint[]
): { isDuplicate: boolean; duplicateId?: string; similarityScore: number } {
  const cleanInput = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');
  const inputWords = new Set(cleanInput.split(/\s+/).filter((w) => w.length > 3));

  let maxScore = 0;
  let topDuplicateId: string | undefined;

  for (const c of existingComplaints) {
    const targetText = `${c.title} ${c.description} ${c.locality}`.toLowerCase();
    const targetWords = new Set(targetText.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3));

    let commonWords = 0;
    inputWords.forEach((word) => {
      if (targetWords.has(word)) commonWords++;
    });

    const score = inputWords.size > 0 ? (commonWords / inputWords.size) * 100 : 0;
    if (score > maxScore) {
      maxScore = score;
      topDuplicateId = c.id;
    }
  }

  return {
    isDuplicate: maxScore > 65,
    duplicateId: maxScore > 65 ? topDuplicateId : undefined,
    similarityScore: Math.round(maxScore),
  };
}

// Fallback & deterministic GovTech AI Screen
export function screenComplaintLocally(
  title: string,
  description: string,
  existingComplaints: Complaint[] = []
): AIAssessment {
  const combined = `${title} ${description}`.toLowerCase();
  
  // Detect language
  const isTelugu = /[\u0C00-\u0C7F]/.test(title + description);
  const languageDetected = isTelugu ? 'Telugu (తెలుగు)' : 'English';

  // Match Department
  let matchedKey = 'sanitation';
  let highestScore = 0;

  for (const [key, mapping] of Object.entries(DEPARTMENT_MAPPINGS)) {
    let score = 0;
    for (const kw of mapping.keywords) {
      if (combined.includes(kw)) score += 3;
    }
    for (const kwTe of mapping.keywordsTe) {
      if ((title + description).includes(kwTe)) score += 5;
    }
    if (score > highestScore) {
      highestScore = score;
      matchedKey = key;
    }
  }

  const dept = DEPARTMENT_MAPPINGS[matchedKey] || DEPARTMENT_MAPPINGS['sanitation'];

  // Check Missing Information
  const missingInfo: string[] = [];
  const hasStreet = /(street|road|nagar|colony|lane|ward|h\.no|house|plot|వీధి|కాలనీ|నగర్)/i.test(combined);
  const hasDuration = /(day|days|week|month|since|yesterday|hours|రోజులు|వారం|నిన్న)/i.test(combined);
  const hasLandmark = /(near|opp|behind|beside|junction|gate|దగ్గర|ఎదురుగా)/i.test(combined);

  if (!hasStreet) missingInfo.push('Precise Street name, Ward number or House/Plot number');
  if (!hasDuration) missingInfo.push('Duration of the problem (e.g., number of days/hours)');
  if (!hasLandmark) missingInfo.push('Nearest prominent landmark for field inspection');

  // Priority Assessment
  let priority = dept.defaultPriority;
  const isEmergency = /(emergency|accident|danger|casualty|death|child|hospital|collapse|electrocution|gas leak|చనిపో|ప్రమాదం|అత్యవసరం)/i.test(combined);
  if (isEmergency) priority = 'critical';

  // Sentiment
  let sentiment: 'calm' | 'frustrated' | 'urgent' | 'emergency' = 'calm';
  if (isEmergency) sentiment = 'emergency';
  else if (/(urgent|immediately|danger|hazard|hazard|త్వరగా)/i.test(combined)) sentiment = 'urgent';
  else if (/(angry|worst|repeated|no action|pathetic|suffering|ఇబ్బంది)/i.test(combined)) sentiment = 'frustrated';

  // Duplicate Check
  const dupCheck = checkDuplicateComplaints(`${title} ${description}`, existingComplaints);

  // Confidence Calculation
  let confidence = 85;
  if (highestScore > 5) confidence += 8;
  if (missingInfo.length === 0) confidence += 5;
  if (confidence > 98) confidence = 98;

  const riskIndicators: string[] = [];
  if (isEmergency) riskIndicators.push('Public safety / bodily harm risk detected');
  if (priority === 'critical' || priority === 'high') riskIndicators.push('High population density civic impact');
  if (missingInfo.length > 1) riskIndicators.push('Vague location might slow field verification');
  if (dupCheck.isDuplicate) riskIndicators.push(`Potential duplicate of active case ${dupCheck.duplicateId} (${dupCheck.similarityScore}% similarity)`);

  return {
    summary: `Citizen grievance mapped to ${dept.name} (${dept.category}). Priority marked as ${priority.toUpperCase()} based on severity indicators.`,
    riskIndicators,
    missingInformation: missingInfo,
    suggestedDepartment: dept.name,
    suggestedDepartmentId: dept.departmentId,
    suggestedCategory: dept.category,
    suggestedPriority: priority,
    confidenceScore: confidence,
    potentialDuplicateOf: dupCheck.isDuplicate ? dupCheck.duplicateId : undefined,
    sentiment,
    languageDetected,
    humanReviewRecommended: missingInfo.length > 0 || dupCheck.isDuplicate || isEmergency,
  };
}

// Conversational AI Intake Engine (Supports Telugu & English)
export function processCitizenAssistantMessage(
  userText: string,
  language: 'en' | 'te' = 'en',
  history: ChatMessage[] = [],
  existingComplaints: Complaint[] = []
): { replyText: string; replyTextTe?: string; draftComplaint?: Partial<Complaint> } {
  const isTeluguInput = /[\u0C00-\u0C7F]/.test(userText);
  const effectiveLang = isTeluguInput ? 'te' : language;
  const assessment = screenComplaintLocally(userText, userText, existingComplaints);

  const isWater = assessment.suggestedCategory === 'Water Supply';
  const isSanitation = assessment.suggestedCategory === 'Sanitation & Solid Waste';
  const isElectricity = assessment.suggestedCategory === 'Electricity & Power';
  const isRoads = assessment.suggestedCategory === 'Roads & Infrastructure';

  let replyEn = '';
  let replyTe = '';

  const draft: Partial<Complaint> = {
    title: userText.length > 70 ? userText.slice(0, 67) + '...' : userText,
    description: userText,
    category: assessment.suggestedCategory,
    departmentId: assessment.suggestedDepartmentId,
    departmentName: assessment.suggestedDepartment,
    priority: assessment.suggestedPriority,
  };

  if (isWater) {
    replyEn = `I understand you are facing a **drinking water supply disruption**.

**Recommended Authority:** ${assessment.suggestedDepartment} (${assessment.suggestedCategory})
**Assigned Priority:** ${assessment.suggestedPriority.toUpperCase()}

To ensure the field crew dispatches without delay, please provide:
1. **Your Exact Locality / Mandal** (e.g., Street 4, Janapriya Nagar, Miyapur)
2. **Number of days tap supply has ceased**
3. **Nearest Landmark or Pipeline Junction**

I have prepared an automated grievance draft for you below. Would you like to review and register it right away?`;

    replyTe = `మీ ప్రాంతంలో **తాగునీటి సరఫరా నిలిచిపోయిన సమస్యను** నేను గుర్తించాను.

**సంబంధిత శాఖ:** హైదరాబాద్ మెట్రోపాలిటన్ వాటర్ సప్లై & సీవరేజ్ బోర్డు (HMWSSB)
**ప్రాధాన్యత:** ${assessment.suggestedPriority.toUpperCase()}

ఫీల్డ్ టీమ్ త్వరగా చేరుకోవడానికి దయచేసి వివరాలు ఇవ్వండి:
1. **మీ కాలనీ / వీధి పేరు మరియు మండలం**
2. **ఎన్ని రోజులుగా నీరు రావడం లేదు?**
3. **సమీప ల్యాండ్‌మార్క్**

మీ ఫిర్యాదు ముసాయిదా సిద్ధం చేయబడింది. మీరు నేరుగా నమోదు చేసుకోవచ్చు.`;
  } else if (isSanitation) {
    replyEn = `I have logged your concern regarding **garbage collection and sanitation**.

**Responsible Authority:** Greater Hyderabad Municipal Corporation (GHMC Sanitation Wing)
**Suggested SLA Target:** 24-48 Hours

To expedite waste lifting by hydraulic compactors:
- Mention the specific lane, street number, or commercial landmark.
- You can also attach a photograph to assist the sanitary inspector.

Review the prepared complaint draft below to submit directly.`;

    replyTe = `మీ ప్రాంతంలో **చెత్త సేకరణ / పారిశుధ్య సమస్యను** గుర్తించాను.

**సంబంధిత శాఖ:** గ్రేటర్ హైదరాబాద్ మున్సిపల్ కార్పొరేషన్ (GHMC శానిటేషన్)
**పరిష్కార గడువు:** 24-48 గంటలు

దయచేసి నిర్దిష్ట వీధి నంబర్ లేదా ల్యాండ్‌మార్క్ వివరాలు అందించండి. ఫోటో జత చేయడం ద్వారా అధికారులు త్వరగా పరిష్కరించగలరు.`;
  } else if (isElectricity) {
    replyEn = `I have registered your grievance regarding **electrical power failure / voltage surge**.

**Responsible Department:** TSSPDCL (Telangana Southern Power Distribution Company)
**Emergency Priority:** ${assessment.suggestedPriority.toUpperCase()}

Please confirm:
1. Is it a single house tripped meter or an entire street/transformer outage?
2. Nearest electrical distribution transformer code if visible.

I have framed your official complaint draft below.`;

    replyTe = `**విద్యుత్ సరఫరా లేదా వోల్టేజ్ సమస్యను** గుర్తించాను.

**సంబంధిత శాఖ:** తెలంగాణ దక్షిణ విద్యుత్ పంపిణీ సంస్థ (TSSPDCL)
**ప్రాధాన్యత:** ${assessment.suggestedPriority.toUpperCase()}

ఒకే ఇంటికి మాత్రమే కరెంట్ పోయిందా లేదా కాలనీ ట్రాన్స్‌ఫార్మర్ అంతా సమస్యగా ఉందా? కింద ఉన్న ఫిర్యాదును సమీక్షించి సమర్పించండి.`;
  } else if (isRoads) {
    replyEn = `I have noted the **road damage / pothole hazard** you reported.

**Responsible Department:** GHMC Engineering Wing & Urban Roads
**Priority:** High / Critical (Pedestrian & Commuter safety)

A safety caution ticket has been drafted. Please mention the specific street or junction so that repair materials and barricades can be mobilized.`;

    replyTe = `మీరు తెలిపిన **రోడ్డు గుంతలు / పాడైన రహదారి సమస్యను** గుర్తించాను.

**సంబంధిత శాఖ:** GHMC ఇంజనీరింగ్ విభాగం
ప్రయాణికుల భద్రత దృష్ట్యా ప్రాధాన్యత కేటాయించబడింది. ఖచ్చితమైన జంక్షన్ లేదా వీధి పేరు పేర్కొనండి.`;
  } else {
    replyEn = `Thank you for sharing your concern. I have analyzed your request:

**Identified Department:** ${assessment.suggestedDepartment}
**Category:** ${assessment.suggestedCategory}
**Recommended Priority:** ${assessment.suggestedPriority.toUpperCase()}

I have prepared an official grievance draft for you below. Please verify the location details and attach any supporting photos if available before submitting.`;

    replyTe = `మీ ఫిర్యాదు వివరాలను విశ్లేషించాను:

**సంబంధిత శాఖ:** ${assessment.suggestedDepartment}
**కేటగిరీ:** ${assessment.suggestedCategory}
**ప్రాధాన్యత:** ${assessment.suggestedPriority.toUpperCase()}

కింద మీ కోసం అధికారిక ముసాయిదా సిద్ధం చేయబడింది. వివరాలు సరిచూసుకొని నమోదు చేయండి.`;
  }

  return {
    replyText: effectiveLang === 'te' ? replyTe : replyEn,
    replyTextTe: replyTe,
    draftComplaint: draft,
  };
}
