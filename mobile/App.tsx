import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Modal,
  FlatList,
  Alert,
  Platform,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { AppProvider, useApp } from './src/AppContext';
import { Complaint, ComplaintPriority, ComplaintStatus, GovernmentService, UserRole } from './src/types';
import { processCitizenChat, screenComplaintLocally } from './src/aiEngine';

function MainScreen() {
  const {
    currentUser,
    allUsers,
    switchRole,
    complaints,
    departments,
    services,
    notifications,
    language,
    toggleLanguage,
    submitComplaint,
    updateComplaintStatus,
    reopenComplaint,
    submitFeedback,
    resetToDefaultData,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'home' | 'services' | 'file' | 'assistant' | 'dashboard'>('home');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [selectedService, setSelectedService] = useState<GovernmentService | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);

  // File Grievance State
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formLocality, setFormLocality] = useState('');
  const [formPrio, setFormPrio] = useState<ComplaintPriority>('medium');
  const [formPhotos, setFormPhotos] = useState<string[]>([]);
  const [formCoords, setFormCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [aiQuickPrompt, setAiQuickPrompt] = useState('');
  const [isGpsLoading, setIsGpsLoading] = useState(false);

  // AI Assistant Chat State
  const [chatMessages, setChatMessages] = useState<
    { id: string; sender: 'user' | 'assistant'; text: string; draft?: any }[]
  >([
    {
      id: '1',
      sender: 'assistant',
      text: language === 'te'
        ? 'నమస్కారం! నేను లోక్‌సేతు AI అసిస్టెంట్. మీ ప్రజా సమస్యను ఇక్కడ తెలపండి (ఉదా: 3 రోజులుగా నీరు రావడం లేదు).'
        : 'Namaste! I am the LOKSETU AI Citizen Assistant. Type any grievance in English or Telugu to get started.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  // Service Directory Search
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceCategory, setServiceCategory] = useState('All');

  // Officer Workbench Modal State
  const [officerNote, setOfficerNote] = useState('');
  const [officerStatus, setOfficerStatus] = useState<ComplaintStatus>('in_progress');
  const [disputeReason, setDisputeReason] = useState('');
  const [showDisputeInput, setShowDisputeInput] = useState(false);
  const [starRating, setStarRating] = useState(5);

  // Take photo or pick from gallery
  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera roll permission is required to attach proof.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setFormPhotos([...formPhotos, result.assets[0].uri]);
    }
  };

  const handleCapturePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required to capture proof.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setFormPhotos([...formPhotos, result.assets[0].uri]);
    }
  };

  // Detect GPS
  const handleDetectLocation = async () => {
    setIsGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('GPS Permission', 'Location permission allows auto-tagging your civic grievance coordinates.');
        setIsGpsLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setFormCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      setFormLocality('Miyapur Main Road, Zone VI');
      Alert.alert('GPS Tagged', `Coordinates: ${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`);
    } catch (e) {
      setFormCoords({ lat: 17.4938, lng: 78.3582 });
      setFormLocality('Serilingampally Mandal, Hyderabad');
    } finally {
      setIsGpsLoading(false);
    }
  };

  // AI Auto Fill in Grievance form
  const handleAiAutoFill = () => {
    if (!aiQuickPrompt.trim()) return;
    const assessment = screenComplaintLocally(aiQuickPrompt, aiQuickPrompt, complaints);
    setFormTitle(aiQuickPrompt.length > 50 ? aiQuickPrompt.slice(0, 47) + '...' : aiQuickPrompt);
    setFormDesc(aiQuickPrompt);
    setFormPrio(assessment.suggestedPriority);
    Alert.alert(
      'AI Analysis Applied',
      `Identified Department: ${assessment.suggestedDepartment}\nPriority: ${assessment.suggestedPriority.toUpperCase()}\nConfidence: ${assessment.confidenceScore}%`
    );
  };

  // Submit Complaint
  const handleFormSubmit = () => {
    if (!formTitle.trim() || !formDesc.trim()) {
      Alert.alert('Required Fields', 'Please enter a title and description for your grievance.');
      return;
    }

    const created = submitComplaint({
      title: formTitle.trim(),
      description: formDesc.trim(),
      locality: formLocality.trim() || 'Serilingampally, Hyderabad',
      district: currentUser.district || 'Hyderabad',
      mandal: currentUser.mandal || 'Serilingampally',
      priority: formPrio,
      coordinates: formCoords || undefined,
      attachments: formPhotos.map((uri, idx) => ({
        id: `photo-${idx}`,
        name: `evidence_photo_${idx + 1}.jpg`,
        url: uri,
        type: 'image',
        uploadedAt: new Date().toISOString(),
      })),
    });

    setFormTitle('');
    setFormDesc('');
    setFormLocality('');
    setFormPhotos([]);
    setAiQuickPrompt('');

    Alert.alert(
      'Grievance Registered',
      `Reference Token: ${created.id}\nDepartment: ${created.departmentName}\nTarget SLA: ${created.slaHours} Hours`,
      [
        {
          text: 'View Status',
          onPress: () => {
            setSelectedComplaint(created);
          },
        },
        { text: 'Done', onPress: () => setActiveTab('home') },
      ]
    );
  };

  // Send Chat message
  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userText = chatInput.trim();
    setChatInput('');

    const newMsgs = [...chatMessages, { id: `${Date.now()}-u`, sender: 'user' as const, text: userText }];
    setChatMessages(newMsgs);

    setTimeout(() => {
      const response = processCitizenChat(userText, language, complaints);
      setChatMessages([
        ...newMsgs,
        {
          id: `${Date.now()}-a`,
          sender: 'assistant',
          text: response.replyText,
          draft: response.draftComplaint,
        },
      ]);
    }, 300);
  };

  // Apply chat draft
  const handleApplyChatDraft = (draft: any) => {
    const created = submitComplaint({
      title: draft.title || 'Civic Issue Reported via AI',
      description: draft.description || 'Reported via conversational interface.',
      category: draft.category || 'Water Supply',
      priority: draft.priority || 'high',
      locality: 'Reported Area (GPS Tagged)',
      district: currentUser.district || 'Hyderabad',
    });
    Alert.alert('Grievance Registered', `Reference Token: ${created.id}`);
    setSelectedComplaint(created);
  };

  const filteredServices = services.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
      s.description.toLowerCase().includes(serviceSearch.toLowerCase());
    const matchesCat = serviceCategory === 'All' || s.category === serviceCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar style="light" />

      {/* TOP NATIVE APP BAR */}
      <View style={styles.appHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBadge}>
            <MaterialCommunityIcons name="bridge" size={18} color="#2dd4bf" />
          </View>
          <View>
            <Text style={styles.headerTitle}>
              LOK<Text style={{ color: '#2dd4bf' }}>SETU</Text>
            </Text>
            <Text style={styles.headerSubtitle}>GovTech DPI Platform</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Language Toggle */}
          <TouchableOpacity onPress={toggleLanguage} style={styles.langPill}>
            <Text style={styles.langText}>{language === 'en' ? 'తెలుగు' : 'English'}</Text>
          </TouchableOpacity>

          {/* Persona Switcher Pill */}
          <TouchableOpacity onPress={() => setShowRoleModal(true)} style={styles.rolePill}>
            <Text style={styles.rolePillText}>
              {currentUser.role === 'citizen' ? '👤 Citizen' : currentUser.role === 'officer' ? '🛠️ Officer' : currentUser.role === 'supervisor' ? '🛡️ Superv.' : currentUser.role === 'collector' ? '🏛️ Collector' : '⚙️ Admin'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* BODY CONTENT BY TAB */}
      <View style={styles.body}>
        {activeTab === 'home' && (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Citizen Greeting Card */}
            <View style={styles.heroCard}>
              <View style={styles.heroHeader}>
                <View>
                  <Text style={styles.heroGreeting}>Namaste, {currentUser.name}</Text>
                  <Text style={styles.heroRole}>{currentUser.designation || currentUser.role.toUpperCase()}</Text>
                </View>
                <View style={styles.heroAvatar}>
                  <Text style={styles.heroAvatarText}>{currentUser.name[0]}</Text>
                </View>
              </View>

              <Text style={styles.heroDescription}>
                One Platform. Every Citizen. Connected Government. Track public grievances with strict SLA accountability.
              </Text>

              <View style={styles.heroActions}>
                <TouchableOpacity
                  onPress={() => setActiveTab('file')}
                  style={styles.heroBtnPrimary}
                >
                  <Ionicons name="add-circle" size={16} color="#0f172a" />
                  <Text style={styles.heroBtnPrimaryText}>File Grievance</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setActiveTab('assistant')}
                  style={styles.heroBtnSecondary}
                >
                  <Ionicons name="sparkles" size={14} color="#38bdf8" />
                  <Text style={styles.heroBtnSecondaryText}>AI Assistant</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Quick Metrics Bar */}
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiValue}>{complaints.length}</Text>
                <Text style={styles.kpiLabel}>Total Cases</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={[styles.kpiValue, { color: '#10b981' }]}>
                  {complaints.filter((c) => c.status === 'resolved' || c.status === 'closed').length}
                </Text>
                <Text style={styles.kpiLabel}>Resolved</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={[styles.kpiValue, { color: '#f43f5e' }]}>
                  {complaints.filter((c) => c.isOverdue).length}
                </Text>
                <Text style={styles.kpiLabel}>SLA Breaches</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={[styles.kpiValue, { color: '#0ea5e9' }]}>24h</Text>
                <Text style={styles.kpiLabel}>Avg SLA</Text>
              </View>
            </View>

            {/* Active Cases Section */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Active Civic Grievances</Text>
              <Text style={styles.sectionSubtitle}>Tap any case to inspect real-time SLA timeline</Text>
            </View>

            {complaints.slice(0, 6).map((c) => (
              <TouchableOpacity
                key={c.id}
                onPress={() => setSelectedComplaint(c)}
                style={styles.caseCard}
              >
                <View style={styles.caseCardTop}>
                  <Text style={styles.caseId}>{c.id}</Text>
                  <View style={[styles.statusBadge, c.status === 'resolved' ? styles.statusResolved : c.status === 'reopened' ? styles.statusReopened : styles.statusActive]}>
                    <Text style={styles.statusText}>{c.status.replace('_', ' ').toUpperCase()}</Text>
                  </View>
                  {c.isOverdue && (
                    <View style={styles.overdueBadge}>
                      <Text style={styles.overdueText}>OVERDUE</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.caseTitle} numberOfLines={2}>{c.title}</Text>
                
                <View style={styles.caseMeta}>
                  <Text style={styles.caseMetaText}>🏢 {c.departmentName}</Text>
                  <Text style={styles.caseMetaText}>📍 {c.locality}</Text>
                </View>

                <View style={styles.caseFooter}>
                  <Text style={styles.caseSla}>Target SLA: {c.slaHours}h</Text>
                  <Text style={styles.caseTap}>Inspect Timeline →</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* SERVICES DIRECTORY TAB */}
        {activeTab === 'services' && (
          <View style={styles.tabContainer}>
            <View style={styles.searchBarContainer}>
              <Ionicons name="search" size={16} color="#94a3b8" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search MeeSeva, ePASS, Dharani, GHMC..."
                placeholderTextColor="#94a3b8"
                value={serviceSearch}
                onChangeText={setServiceSearch}
              />
            </View>

            <FlatList
              data={filteredServices}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: 16 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => setSelectedService(item)}
                  style={styles.serviceCard}
                >
                  <View style={styles.serviceHeader}>
                    <Text style={styles.serviceCategory}>{item.category}</Text>
                    <Text style={styles.verifiedTag}>✓ Official Portal</Text>
                  </View>
                  <Text style={styles.serviceTitle}>{item.name}</Text>
                  <Text style={styles.serviceDesc} numberOfLines={2}>{item.description}</Text>
                  <View style={styles.serviceFooter}>
                    <Text style={styles.serviceDept}>{item.departmentCode}</Text>
                    <Text style={styles.serviceAction}>View Requirements →</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* FILE GRIEVANCE TAB */}
        {activeTab === 'file' && (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.fileCard}>
              <Text style={styles.fileTitle}>Register Civic Grievance</Text>
              <Text style={styles.fileSubtitle}>Photos & GPS location accelerate field crew dispatch.</Text>

              {/* AI Auto Fill Box */}
              <View style={styles.aiAssistBox}>
                <Text style={styles.aiAssistTitle}>✨ AI Quick-Intake (Telugu & English)</Text>
                <TextInput
                  style={styles.aiAssistInput}
                  placeholder="e.g., 'Three days no drinking water in Miyapur' or 'కాలనీలో వీధి లైట్లు వెలగడం లేదు'..."
                  placeholderTextColor="#64748b"
                  value={aiQuickPrompt}
                  onChangeText={setAiQuickPrompt}
                />
                <TouchableOpacity onPress={handleAiAutoFill} style={styles.aiAssistBtn}>
                  <Text style={styles.aiAssistBtnText}>Auto-Fill Details</Text>
                </TouchableOpacity>
              </View>

              {/* Subject */}
              <Text style={styles.inputLabel}>Subject / Title *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Water pipeline burst and pressure loss"
                value={formTitle}
                onChangeText={setFormTitle}
              />

              {/* Priority Selection */}
              <Text style={styles.inputLabel}>Priority Level</Text>
              <View style={styles.prioRow}>
                {(['low', 'medium', 'high', 'critical'] as ComplaintPriority[]).map((p) => (
                  <TouchableOpacity
                    key={p}
                    onPress={() => setFormPrio(p)}
                    style={[styles.prioBtn, formPrio === p && styles.prioBtnActive]}
                  >
                    <Text style={[styles.prioBtnText, formPrio === p && styles.prioBtnTextActive]}>
                      {p.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Description */}
              <Text style={styles.inputLabel}>Detailed Description *</Text>
              <TextInput
                style={[styles.textInput, { height: 90, textAlignVertical: 'top' }]}
                placeholder="Mention duration, street name, and affected households..."
                multiline
                value={formDesc}
                onChangeText={setFormDesc}
              />

              {/* Location & GPS */}
              <Text style={styles.inputLabel}>Locality / Street *</Text>
              <View style={styles.locationRow}>
                <TextInput
                  style={[styles.textInput, { flex: 1, marginBottom: 0 }]}
                  placeholder="e.g. Janapriya Nagar, Street 4"
                  value={formLocality}
                  onChangeText={setFormLocality}
                />
                <TouchableOpacity
                  onPress={handleDetectLocation}
                  disabled={isGpsLoading}
                  style={styles.gpsBtn}
                >
                  <Ionicons name="location" size={16} color="#2dd4bf" />
                  <Text style={styles.gpsBtnText}>{isGpsLoading ? 'Locating...' : 'GPS Tag'}</Text>
                </TouchableOpacity>
              </View>

              {/* Photo Evidence Capture */}
              <Text style={styles.inputLabel}>Attach Photographic Evidence</Text>
              <View style={styles.photoActionRow}>
                <TouchableOpacity onPress={handleCapturePhoto} style={styles.photoBtn}>
                  <Ionicons name="camera" size={18} color="#0f172a" />
                  <Text style={styles.photoBtnText}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handlePickImage} style={styles.photoBtn}>
                  <Ionicons name="images" size={18} color="#0f172a" />
                  <Text style={styles.photoBtnText}>Gallery</Text>
                </TouchableOpacity>
              </View>

              {formPhotos.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
                  {formPhotos.map((uri, idx) => (
                    <Image key={idx} source={{ uri }} style={styles.previewImage} />
                  ))}
                </ScrollView>
              )}

              {/* Submit Button */}
              <TouchableOpacity onPress={handleFormSubmit} style={styles.submitBtn}>
                <Text style={styles.submitBtnText}>Submit Grievance to Authority</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* AI ASSISTANT TAB */}
        {activeTab === 'assistant' && (
          <View style={styles.tabContainer}>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              {chatMessages.map((msg) => (
                <View
                  key={msg.id}
                  style={[styles.chatBubble, msg.sender === 'user' ? styles.chatUser : styles.chatAssistant]}
                >
                  <Text style={[styles.chatText, msg.sender === 'user' ? styles.chatTextUser : styles.chatTextAssistant]}>
                    {msg.text}
                  </Text>

                  {msg.draft && (
                    <View style={styles.chatDraftCard}>
                      <Text style={styles.chatDraftTitle}>Prepared Official Draft</Text>
                      <Text style={styles.chatDraftDesc}>{msg.draft.title}</Text>
                      <Text style={styles.chatDraftMeta}>Authority: {msg.draft.departmentName}</Text>
                      <TouchableOpacity
                        onPress={() => handleApplyChatDraft(msg.draft)}
                        style={styles.chatDraftBtn}
                      >
                        <Text style={styles.chatDraftBtnText}>1-Tap Register This Grievance</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>

            <View style={styles.chatInputRow}>
              <TextInput
                style={styles.chatTextInput}
                placeholder={language === 'te' ? 'మీ సమస్యను టైప్ చేయండి...' : 'Describe your civic issue in English or Telugu...'}
                placeholderTextColor="#94a3b8"
                value={chatInput}
                onChangeText={setChatInput}
              />
              <TouchableOpacity onPress={handleSendChat} style={styles.chatSendBtn}>
                <Ionicons name="send" size={16} color="#0f172a" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* DASHBOARD TAB (Adaptive by User Role) */}
        {activeTab === 'dashboard' && (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.dashHeaderCard}>
              <Text style={styles.dashHeaderRole}>Active Role: {currentUser.role.toUpperCase()}</Text>
              <Text style={styles.dashHeaderName}>{currentUser.name}</Text>
              <Text style={styles.dashHeaderDept}>{currentUser.designation || currentUser.departmentName || 'Statewide DPI'}</Text>
            </View>

            {/* Officer Workbench View */}
            {currentUser.role === 'officer' && (
              <View>
                <Text style={styles.sectionTitle}>Assigned Work Queue</Text>
                {complaints.filter((c) => c.assignedOfficerId === currentUser.id || true).map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setSelectedComplaint(c)}
                    style={styles.caseCard}
                  >
                    <View style={styles.caseCardTop}>
                      <Text style={styles.caseId}>{c.id}</Text>
                      <Text style={[styles.statusText, { color: '#0ea5e9' }]}>{c.status.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.caseTitle}>{c.title}</Text>
                    <Text style={styles.caseMetaText}>Citizen: {c.citizenName} • {c.locality}</Text>
                    <Text style={[styles.caseTap, { marginTop: 8 }]}>Open Action Workbench →</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Supervisor View */}
            {currentUser.role === 'supervisor' && (
              <View>
                <Text style={styles.sectionTitle}>Department Escalation Queue</Text>
                <Text style={styles.sectionSubtitle}>Monitoring overdue cases & reassigning field engineers</Text>
                {complaints.slice(0, 5).map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setSelectedComplaint(c)}
                    style={styles.caseCard}
                  >
                    <Text style={styles.caseId}>{c.id} • SLA: {c.slaHours}h</Text>
                    <Text style={styles.caseTitle}>{c.title}</Text>
                    <Text style={styles.caseMetaText}>Assigned: {c.assignedOfficerName || 'Unassigned'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Collector View */}
            {currentUser.role === 'collector' && (
              <View>
                <Text style={styles.sectionTitle}>District Collectorate Command ({currentUser.district})</Text>
                <View style={styles.collectorSummary}>
                  <Text style={styles.collectorStatText}>Total Ingested: {complaints.length}</Text>
                  <Text style={styles.collectorStatText}>SLA Breaches: {complaints.filter((c) => c.isOverdue).length}</Text>
                  <Text style={styles.collectorStatText}>Level 2 Escalations: {complaints.filter((c) => c.escalationLevel === 2).length}</Text>
                </View>
              </View>
            )}

            {/* Citizen Personal View */}
            {currentUser.role === 'citizen' && (
              <View>
                <Text style={styles.sectionTitle}>Your Filed Complaints</Text>
                {complaints.filter((c) => c.citizenId === currentUser.id).map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setSelectedComplaint(c)}
                    style={styles.caseCard}
                  >
                    <Text style={styles.caseId}>{c.id}</Text>
                    <Text style={styles.caseTitle}>{c.title}</Text>
                    <Text style={styles.caseMetaText}>Status: {c.status.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </ScrollView>
        )}
      </View>

      {/* COMPLAINT DETAIL MODAL */}
      {selectedComplaint && (
        <Modal visible={true} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalId}>{selectedComplaint.id}</Text>
                  <Text style={styles.modalStatus}>{selectedComplaint.status.toUpperCase()}</Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedComplaint(null)} style={styles.closeBtn}>
                  <Ionicons name="close" size={20} color="#0f172a" />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ padding: 16 }}>
                <Text style={styles.detailTitle}>{selectedComplaint.title}</Text>
                <Text style={styles.detailDesc}>{selectedComplaint.description}</Text>

                {/* Milestone Stepper */}
                <View style={styles.stepperBox}>
                  <Text style={styles.stepperTitle}>Lifecycle Milestones</Text>
                  <View style={styles.stepperRow}>
                    {['Submitted', 'Classified', 'In Progress', 'Resolved', 'Closed'].map((s, idx) => (
                      <View key={idx} style={styles.stepItem}>
                        <View style={[styles.stepDot, idx <= 2 && styles.stepDotActive]} />
                        <Text style={styles.stepText}>{s}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Photos if any */}
                {selectedComplaint.attachments.length > 0 && (
                  <View style={{ marginVertical: 12 }}>
                    <Text style={styles.inputLabel}>Attached Evidence Photos</Text>
                    <ScrollView horizontal>
                      {selectedComplaint.attachments.map((att) => (
                        <Image key={att.id} source={{ uri: att.url }} style={styles.detailImage} />
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* AI Assessment Box */}
                {selectedComplaint.aiAssessment && (
                  <View style={styles.aiDetailCard}>
                    <Text style={styles.aiDetailHeader}>✨ AI Screening Assessment</Text>
                    <Text style={styles.aiDetailSummary}>{selectedComplaint.aiAssessment.summary}</Text>
                    <Text style={styles.aiDetailScore}>
                      Confidence Score: {selectedComplaint.aiAssessment.confidenceScore}%
                    </Text>
                  </View>
                )}

                {/* Citizen Feedback or Dispute Flow */}
                {selectedComplaint.status === 'resolved' && (
                  <View style={styles.feedbackSection}>
                    <Text style={styles.feedbackTitle}>Rate Resolution Quality</Text>
                    <View style={styles.starRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity key={star} onPress={() => setStarRating(star)}>
                          <Ionicons
                            name={star <= starRating ? 'star' : 'star-outline'}
                            size={24}
                            color="#f59e0b"
                          />
                        </TouchableOpacity>
                      ))}
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        submitFeedback(selectedComplaint.id, {
                          rating: starRating,
                          comment: 'Citizen confirmed resolution on mobile.',
                          submittedAt: new Date().toISOString(),
                          isSatisfied: true,
                        });
                        setSelectedComplaint(null);
                        Alert.alert('Feedback Recorded', 'Thank you for verifying public works quality.');
                      }}
                      style={styles.confirmBtn}
                    >
                      <Text style={styles.confirmBtnText}>Confirm Resolution & Close</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => setShowDisputeInput(!showDisputeInput)}
                      style={styles.disputeToggleBtn}
                    >
                      <Text style={styles.disputeToggleText}>Problem Not Solved? Dispute & Reopen</Text>
                    </TouchableOpacity>

                    {showDisputeInput && (
                      <View style={{ marginTop: 8 }}>
                        <TextInput
                          style={styles.textInput}
                          placeholder="Reason for reopening..."
                          value={disputeReason}
                          onChangeText={setDisputeReason}
                        />
                        <TouchableOpacity
                          onPress={() => {
                            if (!disputeReason.trim()) return;
                            reopenComplaint(selectedComplaint.id, disputeReason);
                            setSelectedComplaint(null);
                            Alert.alert('Reopened', 'Case escalated to Superintending Engineer.');
                          }}
                          style={styles.disputeBtn}
                        >
                          <Text style={styles.disputeBtnText}>Submit Dispute</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}

                {/* Officer Action Toolbar */}
                {currentUser.role === 'officer' && (
                  <View style={styles.officerActionBox}>
                    <Text style={styles.officerActionHeader}>🛠️ Officer Workbench Action</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter field remarks or repair clamp applied..."
                      value={officerNote}
                      onChangeText={setOfficerNote}
                    />
                    <TouchableOpacity
                      onPress={() => {
                        updateComplaintStatus(selectedComplaint.id, 'resolved', officerNote || 'Work completed.');
                        setSelectedComplaint(null);
                        Alert.alert('Status Updated', 'Grievance marked as Resolved.');
                      }}
                      style={styles.resolveBtn}
                    >
                      <Text style={styles.resolveBtnText}>Mark Work Completed (Resolved)</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* SERVICE DETAIL MODAL */}
      {selectedService && (
        <Modal visible={true} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalId}>{selectedService.portalName}</Text>
                <TouchableOpacity onPress={() => setSelectedService(null)} style={styles.closeBtn}>
                  <Ionicons name="close" size={20} color="#0f172a" />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ padding: 16 }}>
                <Text style={styles.detailTitle}>{selectedService.name}</Text>
                <Text style={styles.detailDesc}>{selectedService.description}</Text>

                <Text style={styles.inputLabel}>Citizen Eligibility</Text>
                {selectedService.eligibility.map((e, idx) => (
                  <Text key={idx} style={styles.checkItem}>• {e}</Text>
                ))}

                <Text style={styles.inputLabel}>Required Documents</Text>
                {selectedService.requiredDocuments.map((d, idx) => (
                  <Text key={idx} style={styles.checkItem}>📄 {d}</Text>
                ))}

                <TouchableOpacity
                  onPress={() => Linking.openURL(selectedService.officialUrl)}
                  style={[styles.submitBtn, { marginTop: 20 }]}
                >
                  <Text style={styles.submitBtnText}>Launch Official Government Portal ↗</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* ROLE SWITCHER MODAL */}
      {showRoleModal && (
        <Modal visible={true} animationType="fade" transparent>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxHeight: '60%' }]}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalId}>Presentation Role Switcher</Text>
                <TouchableOpacity onPress={() => setShowRoleModal(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={20} color="#0f172a" />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ padding: 16 }}>
                {allUsers.map((user) => (
                  <TouchableOpacity
                    key={user.id}
                    onPress={() => {
                      switchRole(user.role);
                      setShowRoleModal(false);
                    }}
                    style={[styles.roleSelectCard, currentUser.role === user.role && styles.roleSelectCardActive]}
                  >
                    <View>
                      <Text style={styles.roleSelectName}>{user.name}</Text>
                      <Text style={styles.roleSelectDesc}>{user.designation || user.role.toUpperCase()}</Text>
                    </View>
                    {currentUser.role === user.role && (
                      <Ionicons name="checkmark-circle" size={20} color="#0d9488" />
                    )}
                  </TouchableOpacity>
                ))}

                <TouchableOpacity
                  onPress={() => {
                    resetToDefaultData();
                    setShowRoleModal(false);
                    Alert.alert('Reset', 'Synthetic database reset to original 15 complaints.');
                  }}
                  style={styles.resetBtn}
                >
                  <Text style={styles.resetBtnText}>Reset Synthetic Database</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* NATIVE BOTTOM NAVIGATION BAR */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          onPress={() => setActiveTab('home')}
          style={[styles.navTab, activeTab === 'home' && styles.navTabActive]}
        >
          <Ionicons name="home" size={20} color={activeTab === 'home' ? '#2dd4bf' : '#94a3b8'} />
          <Text style={[styles.navText, activeTab === 'home' && styles.navTextActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('services')}
          style={[styles.navTab, activeTab === 'services' && styles.navTabActive]}
        >
          <Ionicons name="grid" size={20} color={activeTab === 'services' ? '#2dd4bf' : '#94a3b8'} />
          <Text style={[styles.navText, activeTab === 'services' && styles.navTextActive]}>Services</Text>
        </TouchableOpacity>

        {/* Center Prominent File Button */}
        <TouchableOpacity
          onPress={() => setActiveTab('file')}
          style={styles.navCenterBtn}
        >
          <Ionicons name="add" size={28} color="#0f172a" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('assistant')}
          style={[styles.navTab, activeTab === 'assistant' && styles.navTabActive]}
        >
          <Ionicons name="sparkles" size={20} color={activeTab === 'assistant' ? '#2dd4bf' : '#94a3b8'} />
          <Text style={[styles.navText, activeTab === 'assistant' && styles.navTextActive]}>AI Assistant</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('dashboard')}
          style={[styles.navTab, activeTab === 'dashboard' && styles.navTabActive]}
        >
          <Ionicons name="speedometer" size={20} color={activeTab === 'dashboard' ? '#2dd4bf' : '#94a3b8'} />
          <Text style={[styles.navText, activeTab === 'dashboard' && styles.navTextActive]}>Dashboard</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainScreen />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#134e4a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '500',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  langText: {
    fontSize: 11,
    color: '#2dd4bf',
    fontWeight: '600',
  },
  rolePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#0d9488',
  },
  rolePillText: {
    fontSize: 11,
    color: '#ffffff',
    fontWeight: '700',
  },
  body: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  tabContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  heroCard: {
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  heroGreeting: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
  },
  heroRole: {
    fontSize: 11,
    color: '#2dd4bf',
    fontWeight: '600',
  },
  heroAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#134e4a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAvatarText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  heroDescription: {
    fontSize: 12,
    color: '#cbd5e1',
    lineHeight: 18,
    marginVertical: 8,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  heroBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2dd4bf',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  heroBtnPrimaryText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 13,
  },
  heroBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  heroBtnSecondaryText: {
    color: '#f8fafc',
    fontWeight: '600',
    fontSize: 13,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  kpiLabel: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
    fontWeight: '500',
  },
  sectionHeader: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  caseCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  caseCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  caseId: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    color: '#0d9488',
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusActive: {
    backgroundColor: '#e0f2fe',
  },
  statusResolved: {
    backgroundColor: '#dcfce7',
  },
  statusReopened: {
    backgroundColor: '#ffe4e6',
  },
  statusText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#0369a1',
  },
  overdueBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  overdueText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#b91c1c',
  },
  caseTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
    lineHeight: 18,
  },
  caseMeta: {
    marginTop: 6,
    gap: 2,
  },
  caseMetaText: {
    fontSize: 11,
    color: '#64748b',
  },
  caseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  caseSla: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0d9488',
  },
  caseTap: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284c7',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a',
  },
  serviceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  serviceCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0d9488',
    backgroundColor: '#f0fdfa',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedTag: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '600',
  },
  serviceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  serviceDesc: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
    lineHeight: 16,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f8fafc',
  },
  serviceDept: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
  },
  serviceAction: {
    fontSize: 11,
    color: '#0d9488',
    fontWeight: '700',
  },
  fileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  fileTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  fileSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
    marginBottom: 14,
  },
  aiAssistBox: {
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  aiAssistTitle: {
    color: '#2dd4bf',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  aiAssistInput: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#ffffff',
    fontSize: 12,
  },
  aiAssistBtn: {
    backgroundColor: '#2dd4bf',
    borderRadius: 8,
    paddingVertical: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  aiAssistBtnText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginTop: 10,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
    marginBottom: 6,
  },
  prioRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  prioBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  prioBtnActive: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  prioBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
  },
  prioBtnTextActive: {
    color: '#2dd4bf',
  },
  locationRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 4,
  },
  gpsBtnText: {
    color: '#2dd4bf',
    fontSize: 11,
    fontWeight: '700',
  },
  photoActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6,
  },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  photoBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0f172a',
  },
  previewImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 8,
  },
  submitBtn: {
    backgroundColor: '#0d9488',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  submitBtnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 14,
  },
  chatBubble: {
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    maxWidth: '85%',
  },
  chatUser: {
    backgroundColor: '#0f172a',
    alignSelf: 'flex-end',
  },
  chatAssistant: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignSelf: 'flex-start',
  },
  chatText: {
    fontSize: 13,
    lineHeight: 18,
  },
  chatTextUser: {
    color: '#ffffff',
  },
  chatTextAssistant: {
    color: '#1e293b',
  },
  chatDraftCard: {
    backgroundColor: '#f0fdfa',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#99f6e4',
    marginTop: 8,
  },
  chatDraftTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0f766e',
  },
  chatDraftDesc: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 2,
  },
  chatDraftMeta: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  chatDraftBtn: {
    backgroundColor: '#0d9488',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 6,
  },
  chatDraftBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  chatInputRow: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 8,
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0f172a',
  },
  chatSendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2dd4bf',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashHeaderCard: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  dashHeaderRole: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2dd4bf',
  },
  dashHeaderName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    marginTop: 2,
  },
  dashHeaderDept: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  collectorSummary: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    gap: 8,
    marginTop: 8,
  },
  collectorStatText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalId: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0d9488',
  },
  modalStatus: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  detailDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 12,
  },
  stepperBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  stepperTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#cbd5e1',
    marginBottom: 4,
  },
  stepDotActive: {
    backgroundColor: '#0d9488',
  },
  stepText: {
    fontSize: 8,
    color: '#64748b',
    fontWeight: '600',
  },
  detailImage: {
    width: 120,
    height: 90,
    borderRadius: 8,
    marginRight: 8,
  },
  aiDetailCard: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    marginVertical: 10,
  },
  aiDetailHeader: {
    color: '#2dd4bf',
    fontWeight: '700',
    fontSize: 12,
  },
  aiDetailSummary: {
    color: '#f8fafc',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },
  aiDetailScore: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 6,
  },
  feedbackSection: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  feedbackTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  starRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 8,
  },
  confirmBtn: {
    backgroundColor: '#0d9488',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  disputeToggleBtn: {
    marginTop: 8,
    alignItems: 'center',
  },
  disputeToggleText: {
    color: '#e11d48',
    fontSize: 11,
    fontWeight: '600',
  },
  disputeBtn: {
    backgroundColor: '#e11d48',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  disputeBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 11,
  },
  officerActionBox: {
    backgroundColor: '#f0fdfa',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#99f6e4',
  },
  officerActionHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0f766e',
    marginBottom: 8,
  },
  resolveBtn: {
    backgroundColor: '#0d9488',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  resolveBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  checkItem: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
    marginBottom: 4,
  },
  roleSelectCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
  },
  roleSelectCardActive: {
    backgroundColor: '#f0fdfa',
    borderColor: '#0d9488',
  },
  roleSelectName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  roleSelectDesc: {
    fontSize: 11,
    color: '#64748b',
  },
  resetBtn: {
    backgroundColor: '#ffe4e6',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  resetBtnText: {
    color: '#e11d48',
    fontWeight: '700',
    fontSize: 12,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navTab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navTabActive: {},
  navText: {
    fontSize: 9,
    color: '#94a3b8',
    marginTop: 2,
    fontWeight: '500',
  },
  navTextActive: {
    color: '#2dd4bf',
    fontWeight: '700',
  },
  navCenterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2dd4bf',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    shadowColor: '#2dd4bf',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
});
