import { AIAssessment, ComplaintCategory, ComplaintPriority, Complaint } from './types';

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
    keywords: ['water', 'drinking water', 'tap', 'pipeline', 'tanker', 'manjeera', 'burst', 'low pressure', 'borewell'],
    keywordsTe: ['నీరు', 'తాగునీరు', 'మంచినీళ్ళు', 'పైపు', 'ట్యాంకర్', 'నీటి సరఫరా', 'నల్లా'],
  },
  sanitation: {
    name: 'Greater Hyderabad Municipal Corporation',
    departmentId: 'dept-ghmc',
    code: 'GHMC',
    category: 'Sanitation & Solid Waste',
    defaultPriority: 'medium',
    keywords: ['garbage', 'waste', 'trash', 'dump', 'sweeping', 'cleanliness', 'dead animal', 'mosquito', 'smell'],
    keywordsTe: ['చెత్త', 'చెత్తకుండీ', 'పారిశుధ్యం', 'దుర్వాసన', 'దోమలు', 'పరిశుభ్రత'],
  },
  roads: {
    name: 'Greater Hyderabad Municipal Corporation',
    departmentId: 'dept-ghmc',
    code: 'GHMC',
    category: 'Roads & Infrastructure',
    defaultPriority: 'high',
    keywords: ['road', 'pothole', 'crater', 'asphalt', 'divider', 'footpath', 'flyover', 'accident'],
    keywordsTe: ['రోడ్డు', 'గుంత', 'గుంతలు', 'రోడ్లు', 'ఫుట్‌పాత్', 'ప్రమాదం'],
  },
  electricity: {
    name: 'Telangana Southern Power Distribution Company',
    departmentId: 'dept-tsspdcl',
    code: 'TSSPDCL',
    category: 'Electricity & Power',
    defaultPriority: 'high',
    keywords: ['electricity', 'power', 'current', 'blackout', 'transformer', 'voltage', 'spark', 'wire', 'meter'],
    keywordsTe: ['విద్యుత్', 'కరెంట్', 'ట్రాన్స్‌ఫార్మర్', 'వోల్టేజ్', 'వైరు', 'కరెంటు కోత'],
  },
  drainage: {
    name: 'Greater Hyderabad Municipal Corporation',
    departmentId: 'dept-ghmc',
    code: 'GHMC',
    category: 'Drainage & Sewerage',
    defaultPriority: 'high',
    keywords: ['drainage', 'sewerage', 'manhole', 'overflow', 'gutter', 'drain', 'stagnant'],
    keywordsTe: ['డ్రైనేజీ', 'మురుగు కాలువ', 'మ్యాన్‌హోల్', 'కాలువ'],
  },
  health: {
    name: 'Public Health & Family Welfare Department',
    departmentId: 'dept-health',
    code: 'PHFW',
    category: 'Public Health & Hospitals',
    defaultPriority: 'critical',
    keywords: ['hospital', 'doctor', 'medicine', 'phc', 'aarogyasri', 'ambulance', 'injection', 'fever'],
    keywordsTe: ['ఆసుపత్రి', 'డాక్టర్', 'మందులు', 'ఆరోగ్యశ్రీ', 'వైద్యం'],
  },
};

export function screenComplaintLocally(
  title: string,
  description: string,
  existingComplaints: Complaint[] = []
): AIAssessment {
  const combined = `${title} ${description}`.toLowerCase();
  const isTelugu = /[\u0C00-\u0C7F]/.test(title + description);
  const languageDetected = isTelugu ? 'Telugu (తెలుగు)' : 'English';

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

  const missingInfo: string[] = [];
  const hasStreet = /(street|road|nagar|colony|lane|ward|h\.no|house|plot|వీధి|కాలనీ|నగర్)/i.test(combined);
  const hasDuration = /(day|days|week|month|since|yesterday|hours|రోజులు|వారం)/i.test(combined);

  if (!hasStreet) missingInfo.push('Street / Ward number');
  if (!hasDuration) missingInfo.push('Duration of outage');

  const isEmergency = /(emergency|accident|danger|casualty|death|child|hospital|collapse|ప్రమాదం|అత్యవసరం)/i.test(combined);
  const priority: ComplaintPriority = isEmergency ? 'critical' : dept.defaultPriority;

  return {
    summary: `Mapped to ${dept.name} (${dept.category}). Priority: ${priority.toUpperCase()}.`,
    riskIndicators: isEmergency ? ['Public bodily harm hazard'] : ['Essential utility outage'],
    missingInformation: missingInfo,
    suggestedDepartment: dept.name,
    suggestedDepartmentId: dept.departmentId,
    suggestedCategory: dept.category,
    suggestedPriority: priority,
    confidenceScore: 94,
    sentiment: isEmergency ? 'emergency' : 'frustrated',
    languageDetected,
    humanReviewRecommended: missingInfo.length > 0 || isEmergency,
  };
}

export function processCitizenChat(
  text: string,
  language: 'en' | 'te' = 'en',
  existingComplaints: Complaint[] = []
): { replyText: string; replyTextTe?: string; draftComplaint?: Partial<Complaint> } {
  const isTeluguInput = /[\u0C00-\u0C7F]/.test(text);
  const effectiveLang = isTeluguInput ? 'te' : language;
  const assessment = screenComplaintLocally(text, text, existingComplaints);

  const draft: Partial<Complaint> = {
    title: text.length > 60 ? text.slice(0, 57) + '...' : text,
    description: text,
    category: assessment.suggestedCategory,
    departmentId: assessment.suggestedDepartmentId,
    departmentName: assessment.suggestedDepartment,
    priority: assessment.suggestedPriority,
  };

  const replyEn = `I have analyzed your concern:

**Responsible Department:** ${assessment.suggestedDepartment}
**Category:** ${assessment.suggestedCategory}
**Assigned Priority:** ${assessment.suggestedPriority.toUpperCase()}

I have prepared an official grievance draft for you. You can review and submit it with one tap below.`;

  const replyTe = `మీ సమస్యను విశ్లేషించాను:

**సంబంధిత శాఖ:** ${assessment.suggestedDepartment}
**కేటగిరీ:** ${assessment.suggestedCategory}
**ప్రాధాన్యత:** ${assessment.suggestedPriority.toUpperCase()}

మీ కోసం అధికారిక ఫిర్యాదు ముసాయిదా సిద్ధం చేయబడింది. కింద ఉన్న బటన్‌తో వెంటనే నమోదు చేసుకోవచ్చు.`;

  return {
    replyText: effectiveLang === 'te' ? replyTe : replyEn,
    replyTextTe: replyTe,
    draftComplaint: draft,
  };
}
