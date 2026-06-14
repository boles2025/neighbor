const firebaseConfig = {
  apiKey: "AIzaSyCoGwSHcYDv7wRJYfjOZvDuQivujwKMs-A",
  authDomain: "restaurant-db278.firebaseapp.com",
  databaseURL: "https://restaurant-db278-default-rtdb.firebaseio.com",
  projectId: "restaurant-db278",
  storageBucket: "restaurant-db278.firebasestorage.app",
  messagingSenderId: "630295739358",
  appId: "1:630295739358:web:1480c16beb49777c6bfb4f",
  measurementId: "G-FW6QWPXLGH"
};

const ADMIN_PIN = "8520";
const TS = firebase.database.ServerValue.TIMESTAMP;
const areaLabels = {
  zahraa: "الزهراء",
  s77: "الـ 77",
  minha: "المنحة",
  carnation: "القرنفل"
};

firebase.initializeApp(firebaseConfig);
try {
  firebase.analytics();
} catch (error) {
  console.info("Analytics is not available in this browser.", error);
}

const auth = firebase.auth();
const db = firebase.database();
const provider = new firebase.auth.GoogleAuthProvider();

const state = {
  view: "resident",
  currentUser: null,
  resident: null,
  neighbors: [],
  notifications: [],
  residentRequests: [],
  phoneReveals: {},
  selectedPhoneTarget: null,
  editorContext: "self",
  adminUnlocked: sessionStorage.getItem("adminUnlocked") === "true",
  ignoredModals: new Set(),
  isListedAdmin: false,
  adminResidents: {},
  adminPhoneRequests: {},
  adminChats: [],
  userPrivateChats: [],
  adminReports: [],
  adminPrivateChats: {},
  adminHiddenChats: {},
  privateChatListener: null,
  adminViewChatListener: null,
  accountListeners: [],
  residentListeners: [],
  adminListeners: [],
  
  // New features state
  duesCurrentYear: 2026,
  duesRecord: {},
  maintenanceRequests: [],
  marketplaceAds: [],
  polls: [],
  marketplaceTypeFilter: "all",
  adminMaintenanceStatusFilter: "all",
  adminDuesRecord: {},
  adminPolls: [],
  adminMarketplaceAds: [],
  adminMarketplacePending: [],
  marketplaceSettings: { dailyLimit: 2, weeklyLimit: 5, monthlyLimit: 15 }
};

const $ = (id) => document.getElementById(id);

const refs = {
  adminSignOutBtn: $("adminSignOutBtn"),
  residentSignOutBtn: $("residentSignOutBtn"),
  devCredit: $("devCredit"),
  authScreen: $("authScreen"),
  nationalIdAuthForm: $("nationalIdAuthForm"),
  loginNationalId: $("loginNationalId"),
  loginPassword: $("loginPassword"),
  goToRegisterBtn: $("goToRegisterBtn"),
  forcePasswordChangePanel: $("forcePasswordChangePanel"),
  forcePasswordChangeForm: $("forcePasswordChangeForm"),
  newForcedPassword: $("newForcedPassword"),
  residentArea: $("residentArea"),
  registrationPanel: $("registrationPanel"),
  blockedPanel: $("blockedPanel"),
  residentDashboard: $("residentDashboard"),
  registrationForm: $("registrationForm"),
  registerPassword: $("registerPassword"),
  registrationHint: $("registrationHint"),
  backToLoginBtn: $("backToLoginBtn"),
  profileApartment: $("profileApartment"),
  profileBuilding: $("profileBuilding"),
  profileName: $("profileName"),
  profileWelcomePrefix: $("profileWelcomePrefix"),
  editMyDataBtn: $("editMyDataBtn"),
  neighborSearch: $("neighborSearch"),
  neighborsBuildingGrid: $("neighborsBuildingGrid"),
  neighborDetailDialog: $("neighborDetailDialog"),
  neighborDetailCard: $("neighborDetailCard"),
  chatMessages: $("chatMessages"),
  chatForm: $("chatForm"),
  chatInput: $("chatInput"),
  residentRequestsList: $("residentRequestsList"),
  notificationsList: $("notificationsList"),
  requestsBadge: $("requestsBadge"),
  alertsBadge: $("alertsBadge"),
  homePrivateChatsBadge: $("homePrivateChatsBadge"),
  homeDuesBadge: $("homeDuesBadge"),
  homeMaintenanceBadge: $("homeMaintenanceBadge"),
  homePollsBadge: $("homePollsBadge"),
  homeRequestsBadge: $("homeRequestsBadge"),
  homeAlertsBadge: $("homeAlertsBadge"),
  adminArea: $("adminArea"),
  adminLoginPanel: $("adminLoginPanel"),
  adminDashboard: $("adminDashboard"),
  adminAuthForm: $("adminAuthForm"),
  adminPassword: $("adminPassword"),
  adminSetupHint: $("adminSetupHint"),
  adminResidentsCount: $("adminResidentsCount"),
  adminBlockedCount: $("adminBlockedCount"),
  adminPendingCount: $("adminPendingCount"),
  adminSearch: $("adminSearch"),
  adminAreaFilter: $("adminAreaFilter"),
  addResidentBtn: $("addResidentBtn"),
  viewDeletedResidentsBtn: $("viewDeletedResidentsBtn"),
  deletedResidentsDialog: $("deletedResidentsDialog"),
  deletedResidentsList: $("deletedResidentsList"),
  closeDeletedResidentsDialogBtn: $("closeDeletedResidentsDialogBtn"),
  exportExcelBtn: $("exportExcelBtn"),
  adminResidentsTable: $("adminResidentsTable"),
  buildingAdminNavBtn: $("buildingAdminNavBtn"),
  buildingResidentsTable: $("buildingResidentsTable"),
  buildingAddResidentBtn: $("buildingAddResidentBtn"),
  buildingAlertForm: $("buildingAlertForm"),
  buildingAlertTitle: $("buildingAlertTitle"),
  buildingAlertBody: $("buildingAlertBody"),
  adminPhoneRequestsList: $("adminPhoneRequestsList"),
  alertTargetType: $("alertTargetType"),
  alertResidentLabel: $("alertResidentLabel"),
  alertResident: $("alertResident"),
  alertAreaLabel: $("alertAreaLabel"),
  alertArea: $("alertArea"),
  alertBuildingLabel: $("alertBuildingLabel"),
  alertBuilding: $("alertBuilding"),
  alertTitle: $("alertTitle"),
  alertBody: $("alertBody"),
  adminAlertForm: $("adminAlertForm"),
  alertResult: $("alertResult"),
  refreshAdminChatBtn: $("refreshAdminChatBtn"),
  adminChatList: $("adminChatList"),
  phoneRequestDialog: $("phoneRequestDialog"),
  phoneRequestForm: $("phoneRequestForm"),
  phoneRequestTarget: $("phoneRequestTarget"),
  phoneRequestReason: $("phoneRequestReason"),
  cancelPhoneRequestBtn: $("cancelPhoneRequestBtn"),
  residentEditorDialog: $("residentEditorDialog"),
  residentEditorForm: $("residentEditorForm"),
  residentEditorTitle: $("residentEditorTitle"),
  editorUid: $("editorUid"),
  editorName: $("editorName"),
  editorNationalId: $("editorNationalId"),
  editorPhone: $("editorPhone"),
  editorJob: $("editorJob"),
  editorArea: $("editorArea"),
  editorBuilding: $("editorBuilding"),
  editorApartment: $("editorApartment"),
  editorStatus: $("editorStatus"),
  editorStatusLabel: $("editorStatusLabel"),
  editorPasswordLabel: $("editorPasswordLabel"),
  editorPassword: $("editorPassword"),
  cancelEditorBtn: $("cancelEditorBtn"),
  notificationModal: $("notificationModal"),
  notificationModalTitle: $("notificationModalTitle"),
  notificationModalBody: $("notificationModalBody"),
  notificationDoneBtn: $("notificationDoneBtn"),
  notificationIgnoreBtn: $("notificationIgnoreBtn"),
  adminResetPasswordDialog: $("adminResetPasswordDialog"),
  adminResetPasswordForm: $("adminResetPasswordForm"),
  resetPasswordTargetName: $("resetPasswordTargetName"),
  adminNewPassword: $("adminNewPassword"),
  cancelResetPasswordBtn: $("cancelResetPasswordBtn"),
  toast: $("toast"),
  
  // New Private Chat refs
  privateChatsBadge: $("privateChatsBadge"),
  conversationsList: $("conversationsList"),
  activeConversationEmpty: $("activeConversationEmpty"),
  activeConversationContent: $("activeConversationContent"),
  backToConversationsBtn: $("backToConversationsBtn"),
  activeChatName: $("activeChatName"),
  reportAbuseBtn: $("reportAbuseBtn"),
  activeChatMessages: $("activeChatMessages"),
  activeChatForm: $("activeChatForm"),
  activeChatInput: $("activeChatInput"),
  
  // New Admin moderation refs
  adminReportsBadge: $("adminReportsBadge"),
  adminReportsList: $("adminReportsList"),
  adminPrivateChatsList: $("adminPrivateChatsList"),
  adminViewChatDialog: $("adminViewChatDialog"),
  adminViewChatTitle: $("adminViewChatTitle"),
  adminViewChatMessages: $("adminViewChatMessages"),
  closeAdminViewChatBtn: $("closeAdminViewChatBtn"),
  
  // New features refs
  bottomNav: document.querySelector(".bottom-nav"),
  duesPanel: $("duesPanel"),
  duesProgressPercent: $("duesProgressPercent"),
  duesProgressBarFill: $("duesProgressBarFill"),
  duesMonthsContainer: $("duesMonthsContainer"),
  maintenancePanel: $("maintenancePanel"),
  maintenanceList: $("maintenanceList"),
  addComplaintBtn: $("addComplaintBtn"),
  createMaintenanceDialog: $("createMaintenanceDialog"),
  createMaintenanceForm: $("createMaintenanceForm"),
  complaintTitle: $("complaintTitle"),
  complaintDesc: $("complaintDesc"),
  cancelComplaintBtn: $("cancelComplaintBtn"),
  marketplacePanel: $("marketplacePanel"),
  marketplaceList: $("marketplaceList"),
  addMarketplaceAdBtn: $("addMarketplaceAdBtn"),
  marketplaceTypeFilter: $("marketplaceTypeFilter"),
  createMarketplaceAdDialog: $("createMarketplaceAdDialog"),
  createMarketplaceAdForm: $("createMarketplaceAdForm"),
  adTitle: $("adTitle"),
  adDesc: $("adDesc"),
  adPrice: $("adPrice"),
  adType: $("adType"),
  adPhone: $("adPhone"),
  cancelAdBtn: $("cancelAdBtn"),
  pollsPanel: $("pollsPanel"),
  pollsList: $("pollsList"),
  morePanel: $("morePanel"),
  mobilePrivateChatsBadge: $("mobilePrivateChatsBadge"),
  mobileMoreBadge: $("mobileMoreBadge"),
  moreMenuBuildingAdminCard: $("moreMenuBuildingAdminCard"),
  emergencyContactsDialog: $("emergencyContactsDialog"),
  closeEmergencyBtn: $("closeEmergencyBtn"),
  duesBadge: $("duesBadge"),
  maintenanceBadge: $("maintenanceBadge"),
  pollsBadge: $("pollsBadge"),
  moreRequestsBadge: $("moreRequestsBadge"),
  moreNotificationsBadge: $("moreNotificationsBadge"),
  moreDuesBadge: $("moreDuesBadge"),
  moreMaintenanceBadge: $("moreMaintenanceBadge"),
  morePollsBadge: $("morePollsBadge"),

  // Admin refs
  adminDuesPanel: $("adminDuesPanel"),
  adminDuesAreaFilter: $("adminDuesAreaFilter"),
  adminDuesBuildingFilter: $("adminDuesBuildingFilter"),
  adminDuesYearFilter: $("adminDuesYearFilter"),
  adminLoadDuesBtn: $("adminLoadDuesBtn"),
  adminDuesContainer: $("adminDuesContainer"),
  adminMaintenancePanel: $("adminMaintenancePanel"),
  adminMaintenanceStatusFilter: $("adminMaintenanceStatusFilter"),
  adminMaintenanceList: $("adminMaintenanceList"),
  adminPollsPanel: $("adminPollsPanel"),
  adminCreatePollBtn: $("adminCreatePollBtn"),
  adminPollsList: $("adminPollsList"),
  adminMarketplacePanel: $("adminMarketplacePanel"),
  adminMarketplaceList: $("adminMarketplaceList"),
  adminMarketplacePendingList: $("adminMarketplacePendingList"),
  pendingAdsCount: $("pendingAdsCount"),
  marketplaceDailyLimit: $("marketplaceDailyLimit"),
  marketplaceWeeklyLimit: $("marketplaceWeeklyLimit"),
  marketplaceMonthlyLimit: $("marketplaceMonthlyLimit"),
  saveMarketplaceLimitsBtn: $("saveMarketplaceLimitsBtn"),
  createPollDialog: $("createPollDialog"),
  createPollForm: $("createPollForm"),
  pollQuestionInput: $("pollQuestionInput"),
  pollScope: $("pollScope"),
  pollOpt1: $("pollOpt1"),
  pollOpt2: $("pollOpt2"),
  pollOpt3: $("pollOpt3"),
  pollOpt4: $("pollOpt4"),
  cancelCreatePollBtn: $("cancelCreatePollBtn"),
  adminComplaintNotesDialog: $("adminComplaintNotesDialog"),
  adminComplaintNotesForm: $("adminComplaintNotesForm"),
  complaintEditorId: $("complaintEditorId"),
  complaintStatusSelect: $("complaintStatusSelect"),
  complaintAdminNotes: $("complaintAdminNotes"),
  cancelComplaintNotesBtn: $("cancelComplaintNotesBtn")
};

// Resident Session management
function getResidentSession() {
  return localStorage.getItem("residentUid");
}

function setResidentSession(uid) {
  if (uid) localStorage.setItem("residentUid", uid);
  else localStorage.removeItem("residentUid");
}

function addListener(bucket, ref, event, handler, errorHandler) {
  ref.on(event, handler, errorHandler || firebaseError);
  bucket.push(() => ref.off(event, handler));
}

function clearListeners(bucket) {
  while (bucket.length) {
    const off = bucket.pop();
    off();
  }
}

function show(element, shouldShow = true) {
  element.classList.toggle("hidden", !shouldShow);
}

function toast(message, type = "normal") {
  refs.toast.textContent = message;
  refs.toast.className = `toast ${type === "error" ? "error" : ""}`;
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => show(refs.toast, false), 3800);
}

function firebaseError(error) {
  console.error(error);
  const message = error && error.message ? error.message : "حدث خطأ غير متوقع";
  toast(message, "error");
}

function showBrowserNotification(title, body) {
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    try {
      new Notification(title, { body });
    } catch (err) {
      console.warn("Browser Notification failed", err);
    }
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function digitsOnly(value) {
  return String(value || "").replace(/[^0-9]/g, "");
}

function isDigits(value, length) {
  const text = String(value || "");
  const pattern = length ? new RegExp(`^[0-9]{${length}}$`) : /^[0-9]+$/;
  return pattern.test(text);
}

function areaName(areaKey) {
  return areaLabels[areaKey] || areaKey || "-";
}

function makeScope(areaKey, building) {
  return `${areaKey}-${digitsOnly(building)}`;
}

function objectToArray(value) {
  return Object.entries(value || {}).map(([id, item]) => ({ id, ...item }));
}

function sortByApartment(a, b) {
  return Number(a.apartment || 0) - Number(b.apartment || 0) || String(a.name || "").localeCompare(String(b.name || ""), "ar");
}

function formatDate(value) {
  if (!value) return "-";
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      dateStyle: "short",
      timeStyle: "short"
    }).format(new Date(value));
  } catch (error) {
    return "-";
  }
}

function statusLabel(status) {
  if (status === "blocked") return "محظور";
  if (status === "approved") return "مقبول";
  if (status === "rejected") return "مرفوض";
  if (status === "pending") return "معلق";
  return "نشط";
}

function requestStatusClass(status) {
  if (status === "approved") return "approved";
  if (status === "rejected") return "rejected";
  if (status === "blocked") return "blocked";
  return "pending";
}

function publicProfileFrom(record) {
  return {
    uid: record.uid,
    name: record.name,
    job: record.job,
    areaKey: record.areaKey,
    areaName: areaName(record.areaKey),
    building: record.building,
    apartment: record.apartment,
    scope: record.scope,
    status: record.status,
    updatedAt: TS
  };
}

function buildResidentRecord(uid, values, oldRecord = {}) {
  const areaKey = values.areaKey;
  const building = digitsOnly(values.building);
  const apartment = digitsOnly(values.apartment);
  const scope = makeScope(areaKey, building);

  const record = {
    ...oldRecord,
    uid,
    name: values.name.trim(),
    nationalId: digitsOnly(values.nationalId),
    phone: String(values.phone || "").trim(),
    job: values.job.trim(),
    areaKey,
    areaName: areaName(areaKey),
    building,
    apartment,
    scope,
    status: values.status || oldRecord.status || "active",
    email: oldRecord.email || state.currentUser?.email || "",
    authName: oldRecord.authName || state.currentUser?.displayName || "",
    photoURL: oldRecord.photoURL || state.currentUser?.photoURL || "",
    role: oldRecord.role || "resident",
    source: oldRecord.source || values.source || "resident",
    createdAt: oldRecord.createdAt || TS,
    updatedAt: TS
  };

  if (values.password !== undefined) {
    record.password = values.password;
  }
  return record;
}

function validateResidentValues(values) {
  if (!values.name.trim()) throw new Error("اكتب اسم الساكن");
  if (!isDigits(values.nationalId, 14)) throw new Error("الرقم القومي لازم يكون 14 رقم إنجليزي");
  if (!/^[0-9+]{8,18}$/.test(String(values.phone || ""))) throw new Error("رقم الموبايل لازم يكون أرقام إنجليزية");
  if (!values.job.trim()) throw new Error("اكتب الوظيفة");
  if (!areaLabels[values.areaKey]) throw new Error("اختار المنطقة");
  if (!isDigits(values.building)) throw new Error("رقم العمارة لازم يكون أرقام إنجليزية فقط");
  if (!isDigits(values.apartment)) throw new Error("رقم الشقة لازم يكون أرقام إنجليزية فقط");

  if (state.editorContext === "admin-add" || state.editorContext === "building-admin-add") {
    if (!values.password || !values.password.trim()) {
      throw new Error("يجب كتابة كلمة مرور للساكن الجديد");
    }
    if (!/^\d+$/.test(values.password)) {
      throw new Error("كلمة المرور يجب أن تكون أرقام فقط");
    }
  }
}

function readRegistrationValues() {
  return {
    name: refs.registrationForm.fullName.value,
    nationalId: refs.registrationForm.nationalId.value,
    phone: refs.registrationForm.phone.value,
    job: refs.registrationForm.job.value,
    areaKey: refs.registrationForm.area.value,
    building: refs.registrationForm.building.value,
    apartment: refs.registrationForm.apartment.value,
    status: "active",
    source: "resident"
  };
}

function readEditorValues() {
  const vals = {
    name: refs.editorName.value,
    nationalId: refs.editorNationalId.value,
    phone: refs.editorPhone.value,
    job: refs.editorJob.value,
    areaKey: refs.editorArea.value,
    building: refs.editorBuilding.value,
    apartment: refs.editorApartment.value,
    status: refs.editorStatus.value,
    source: (state.editorContext === "admin-add" || state.editorContext === "building-admin-add") ? "manual" : undefined
  };
  if (refs.editorPassword.value.trim() !== "") {
    vals.password = refs.editorPassword.value.trim();
  }
  return vals;
}

async function handleNationalIdLogin(event) {
  event.preventDefault();
  const nationalId = refs.loginNationalId.value.trim();
  const password = refs.loginPassword.value.trim();

  if (!/^\d{14}$/.test(nationalId)) return toast("الرقم القومي يجب أن يكون 14 رقماً باللغة الإنجليزية", "error");
  if (!/^\d+$/.test(password)) return toast("كلمة المرور يجب أن تتكون من أرقام باللغة الإنجليزية فقط", "error");

  try {
    const snap = await db.ref("residents").orderByChild("nationalId").equalTo(nationalId).once("value");
    if (!snap.exists()) return toast("الرقم القومي غير مسجل", "error");

    let foundResident = null;
    snap.forEach((child) => {
      if (child.val().password === password) foundResident = child.val();
    });

    if (!foundResident) return toast("كلمة المرور غير صحيحة", "error");

    if (foundResident.status === "blocked") return toast("هذا الحساب محظور من الإدارة", "error");

    setResidentSession(foundResident.uid);
    state.resident = foundResident;
    
    // Clear inputs
    refs.loginNationalId.value = "";
    refs.loginPassword.value = "";
    toast("تم الدخول بنجاح");
    
    // Force reload state
    initResidentData(foundResident.uid);
  } catch (error) {
    firebaseError(error);
  }
}

async function handleForcePasswordChange(event) {
  event.preventDefault();
  const newPass = refs.newForcedPassword.value.trim();
  if (!/^\d+$/.test(newPass)) return toast("كلمة المرور يجب أن تتكون من أرقام باللغة الإنجليزية فقط", "error");

  const uid = getResidentSession();
  if (!uid) return signOut();

  try {
    await db.ref(`residents/${uid}`).update({
      password: newPass,
      requirePasswordChange: null
    });
    state.resident.password = newPass;
    state.resident.requirePasswordChange = false;
    refs.newForcedPassword.value = "";
    toast("تم تحديث كلمة المرور بنجاح");
    renderShell();
  } catch (error) {
    firebaseError(error);
  }
}

async function initResidentData(uid) {
  try {
    const snap = await db.ref(`residents/${uid}`).once("value");
    if (snap.exists()) {
      state.resident = snap.val();
      setupResidentRealtime();
      if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
      }
    } else {
      setResidentSession(null);
      state.resident = null;
    }
  } catch (err) {
    firebaseError(err);
  } finally {
    renderShell();
  }
}

async function init() {
  wireEvents();

  const sessionUid = getResidentSession();
  if (sessionUid) {
    await initResidentData(sessionUid);
  } else {
    renderShell();
  }
}

function signOut() {
  if (state.view === "admin") {
    state.adminUnlocked = false;
    sessionStorage.removeItem("adminUnlocked");
    renderShell();
  } else {
    setResidentSession(null);
    state.resident = null;
    clearListeners(state.residentListeners);
    renderShell();
  }
}

function renderShell() {
  const isAdminView = state.view === "admin";
  const sessionUid = getResidentSession();
  
  // Handle Navigation
  if (state.resident && state.resident.role === "building_admin") {
    show(refs.buildingAdminNavBtn, true);
    if (state.view !== "admin") renderBuildingAdminPanel();
  } else {
    show(refs.buildingAdminNavBtn, false);
  }

  show(refs.adminArea, isAdminView);
  show(refs.authScreen, Boolean(!isAdminView && !sessionUid && !state.showRegistration));
  show(refs.registrationPanel, Boolean(!isAdminView && !sessionUid && state.showRegistration));
  show(refs.residentArea, !isAdminView && Boolean(sessionUid));

  if (!isAdminView && sessionUid) {
    if (state.resident && state.resident.requirePasswordChange) {
      show(refs.forcePasswordChangePanel, true);
      show(refs.residentDashboard, false);
      show(refs.blockedPanel, false);
    } else {
      show(refs.forcePasswordChangePanel, false);
      renderResident();
    }
  }

  if (isAdminView) {
    renderAdminGate();
  }
}

function getGenderTitle(nationalId) {
  if (!nationalId || nationalId.length !== 14) return "أستاذ/ة";
  const genderDigit = Number(nationalId.charAt(12));
  return (genderDigit % 2 === 0) ? "أستاذة" : "أستاذ";
}

function renderResident() {
  const record = state.resident;
  const isBlocked = record?.status === "blocked";

  show(refs.blockedPanel, isBlocked);
  show(refs.residentDashboard, !isBlocked);

  if (isBlocked || !record) return;

  const title = getGenderTitle(record.nationalId);
  refs.profileWelcomePrefix.textContent = `أهلاً بك يا ${title} `;
  refs.profileName.textContent = record.name || "-";
  refs.profileApartment.textContent = record.apartment || "-";
  refs.profileBuilding.textContent = record.building || "-";
  
  // Update badges
  const unreadAlerts = state.notifications.filter(n => !n.seen).length;
  if (unreadAlerts > 0) {
    refs.alertsBadge.textContent = unreadAlerts;
    show(refs.alertsBadge, true);
  } else {
    show(refs.alertsBadge, false);
  }

  const newRequests = (state.incomingRequests || []).filter(r => r.status === "pending").length;
  if (newRequests > 0) {
    refs.requestsBadge.textContent = newRequests;
    show(refs.requestsBadge, true);
  } else {
    show(refs.requestsBadge, false);
  }

  renderNeighbors();
  renderResidentRequests();
  renderNotifications();
  
  // New features rendering calls
  renderDues();
  renderComplaints();
  renderMarketplace();
  renderPolls();
  updateMobileBadges();
}

function setupResidentRealtime() {
  clearListeners(state.residentListeners);
  const record = state.resident;
  if (!record || record.status === "blocked") {
    state.neighbors = [];
    state.notifications = [];
    state.incomingRequests = [];
    state.outgoingRequests = [];
    state.phoneReveals = {};
    state.duesRecord = {};
    state.maintenanceRequests = [];
    state.marketplaceAds = [];
    state.polls = [];
    return;
  }

  const neighborsQuery = db.ref("publicResidents").orderByChild("scope").equalTo(record.scope);
  addListener(state.residentListeners, neighborsQuery, "value", (snapshot) => {
    state.neighbors = objectToArray(snapshot.val()).filter((item) => item.status !== "blocked").sort(sortByApartment);
    renderResident();
  });

  const chatQuery = db.ref(`chats/${record.scope}/messages`).limitToLast(80);
  addListener(state.residentListeners, chatQuery, "value", (snapshot) => {
    renderChat(objectToArray(snapshot.val()).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)));
  });

  const notificationsQuery = db.ref(`notifications/${record.uid}`).limitToLast(80);
  addListener(state.residentListeners, notificationsQuery, "value", (snapshot) => {
    const oldNotifications = state.notifications || [];
    state.notifications = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    
    if (oldNotifications.length > 0) {
      const newItems = state.notifications.filter(n => !oldNotifications.some(old => old.id === n.id));
      newItems.forEach(n => {
        if (!n.seen) {
          showBrowserNotification(n.title || "تنبيه جديد", n.body || "");
        }
      });
    }
    renderResident();
  });

  const outRequestsQuery = db.ref("phoneRequests").orderByChild("requesterUid").equalTo(record.uid);
  addListener(state.residentListeners, outRequestsQuery, "value", (snapshot) => {
    state.outgoingRequests = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    renderResident();
  });

  const inRequestsQuery = db.ref("phoneRequests").orderByChild("targetUid").equalTo(record.uid);
  addListener(state.residentListeners, inRequestsQuery, "value", (snapshot) => {
    state.incomingRequests = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    renderResident();
  });

  addListener(state.residentListeners, db.ref(`phoneReveals/${record.uid}`), "value", (snapshot) => {
    state.phoneReveals = snapshot.val() || {};
    renderResident();
  });

  const userPrivateChatsQuery = db.ref(`userPrivateChats/${record.uid}`);
  addListener(state.residentListeners, userPrivateChatsQuery, "value", (snapshot) => {
    state.userPrivateChats = objectToArray(snapshot.val()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    renderPrivateChatsBadge();
    renderConversationsList();
  });

  // 1. Realtime listener for resident building dues
  const duesQuery = db.ref(`dues/${record.scope}/${state.duesCurrentYear}/${record.apartment}`);
  addListener(state.residentListeners, duesQuery, "value", (snapshot) => {
    state.duesRecord = snapshot.val() || {};
    renderDues();
  });

  // 2. Realtime listener for resident building maintenance requests / complaints
  const maintenanceQuery = db.ref("maintenanceRequests").orderByChild("scope").equalTo(record.scope);
  addListener(state.residentListeners, maintenanceQuery, "value", (snapshot) => {
    state.maintenanceRequests = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    renderComplaints();
  });

  // 3. Realtime listener for marketplace ads
  const marketplaceQuery = db.ref("marketplace").limitToLast(100);
  addListener(state.residentListeners, marketplaceQuery, "value", (snapshot) => {
    state.marketplaceAds = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    renderMarketplace();
  });

  // 4. Realtime listener for polls (scope-specific or all)
  const pollsQuery = db.ref("polls").limitToLast(50);
  addListener(state.residentListeners, pollsQuery, "value", (snapshot) => {
    state.polls = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    renderPolls();
  });
}

async function handleRegistration(event) {
  event.preventDefault();

  const values = readRegistrationValues();
  const password = refs.registerPassword.value.trim();
  if (!/^\d+$/.test(password)) return toast("كلمة المرور يجب أن تتكون من أرقام باللغة الإنجليزية فقط", "error");

  try {
    validateResidentValues(values);
    refs.registrationHint.textContent = "جاري التسجيل...";
    const nationalId = digitsOnly(values.nationalId);
    
    const snap = await db.ref(`nationalIds/${nationalId}`).once("value");
    if (snap.exists()) {
      const existing = snap.val();
      if (typeof existing === "string" && existing.startsWith("locked:")) {
        throw new Error("هذا الرقم القومي مقفل بسبب حذف حساب الساكن. لا يمكن التسجيل مجدداً إلا بعد قيام الأدمن باسترجاع الحساب من المحذوفين.");
      }
      throw new Error("الرقم القومي مسجل بالفعل لساكن آخر.");
    }

    const uid = db.ref("residents").push().key;

    const record = buildResidentRecord(uid, values, {});
    record.password = password; // Store password

    await db.ref().update({
      [`residents/${uid}`]: record,
      [`publicResidents/${uid}`]: publicProfileFrom(record),
      [`nationalIds/${nationalId}`]: uid
    });

    refs.registrationForm.reset();
    refs.registrationHint.textContent = "";
    toast("تم تسجيل الحساب والدخول بنجاح");
    
    setResidentSession(uid);
    state.showRegistration = false;
    initResidentData(uid);
  } catch (error) {
    refs.registrationHint.textContent = "";
    firebaseError(error);
  }
}

function getFloorAndSlot(apartmentStr) {
  const num = parseInt(apartmentStr, 10);
  if (isNaN(num)) return null;
  
  let floor = 1;
  let slot = 1;
  
  if (num >= 100 && num <= 699) {
    floor = Math.floor(num / 100);
    slot = num % 10;
  } else if (num >= 11 && num <= 69) {
    floor = Math.floor(num / 10);
    slot = num % 10;
  } else if (num >= 1 && num <= 24) {
    floor = Math.ceil(num / 4);
    slot = ((num - 1) % 4) + 1;
  } else {
    floor = ((num - 1) % 6) + 1;
    slot = ((num - 1) % 4) + 1;
  }
  
  floor = Math.max(1, Math.min(6, floor));
  slot = Math.max(1, Math.min(4, slot));
  
  return { floor, slot };
}

function renderNeighbors() {
  if (!refs.neighborsBuildingGrid) return;

  const query = refs.neighborSearch.value.trim().toLowerCase();
  
  // Group residents by floor and slot
  const residentsMap = {};
  
  // Add current resident
  if (state.resident) {
    const loc = getFloorAndSlot(state.resident.apartment);
    if (loc) {
      const key = `${loc.floor}-${loc.slot}`;
      if (!residentsMap[key]) residentsMap[key] = [];
      residentsMap[key].push({ ...state.resident, isCurrentUser: true });
    }
  }
  
  // Add neighbors
  state.neighbors.forEach(item => {
    if (state.resident && item.uid === state.resident.uid) return;
    const loc = getFloorAndSlot(item.apartment);
    if (loc) {
      const key = `${loc.floor}-${loc.slot}`;
      if (!residentsMap[key]) residentsMap[key] = [];
      residentsMap[key].push({ ...item, isCurrentUser: false });
    }
  });

  // Determine apartment numbering format dynamically
  let formatType = "digits";
  if (state.resident && state.resident.apartment) {
    const apt = Number(state.resident.apartment);
    if (apt >= 100) formatType = "hundreds";
    else if (apt >= 10) formatType = "tens";
  }
  
  function getDefaultAptNum(floor, slot) {
    if (formatType === "hundreds") return floor * 100 + slot;
    if (formatType === "tens") return floor * 10 + slot;
    return (floor - 1) * 4 + slot;
  }

  let html = "";
  
  // Render building floors from top (6) to bottom (1)
  for (let f = 6; f >= 1; f--) {
    let apartmentsHtml = "";
    
    // 4 slots per floor
    for (let s = 1; s <= 4; s++) {
      const key = `${f}-${s}`;
      const residents = residentsMap[key] || [];
      const isOccupied = residents.length > 0;
      const primaryRes = isOccupied ? residents[0] : null;
      
      let classes = ["apt-box"];
      let aptLabel = getDefaultAptNum(f, s);
      let residentName = "شاغرة";
      let dataUidAttr = "";
      
      if (isOccupied) {
        classes.push("occupied");
        aptLabel = primaryRes.apartment;
        residentName = primaryRes.name;
        dataUidAttr = `data-uid="${escapeHtml(primaryRes.uid)}"`;
        
        if (primaryRes.isCurrentUser) {
          classes.push("current-user");
          residentName = "أنت";
        }
        
        // Search highlighting
        if (query) {
          const matchText = `${primaryRes.name} ${primaryRes.apartment} ${primaryRes.job || ""}`.toLowerCase();
          if (matchText.includes(query)) {
            classes.push("matched");
          } else {
            classes.push("dimmed");
          }
        }
      } else {
        if (query) {
          classes.push("dimmed");
        }
      }
      
      apartmentsHtml += `
        <div class="${classes.join(" ")}" ${dataUidAttr} title="شقة ${escapeHtml(aptLabel)}: ${escapeHtml(residentName)}">
          <div class="apt-box-top">
            <span class="apt-num">${escapeHtml(aptLabel)}</span>
            <span class="apt-chat-icon">💬</span>
          </div>
          <span class="apt-resident-name">${escapeHtml(residentName)}</span>
        </div>
      `;
    }
    
    html += `
      <div class="floor-row">
        <div class="floor-label">الدور ${f}</div>
        <div class="apartments-row">
          ${apartmentsHtml}
        </div>
      </div>
    `;
  }
  
  refs.neighborsBuildingGrid.innerHTML = html;
}

function showNeighborDetail(uid) {
  const isSelf = uid === state.resident?.uid;
  const res = isSelf ? state.resident : state.neighbors.find(n => n.uid === uid);
  if (!res) return;

  const reveal = state.phoneReveals[uid] || {};
  const isPhoneRevealed = isSelf || !!reveal.phone;
  const title = getGenderTitle(res.nationalId);

  refs.neighborDetailCard.innerHTML = `
    <h3 style="margin-bottom: 4px;">الجار: ${escapeHtml(title)} ${escapeHtml(res.name)}</h3>
    <p style="font-size: 14px; color: var(--muted); margin-bottom: 16px;">
      الدور ${escapeHtml(getFloorAndSlot(res.apartment)?.floor || "-")} • شقة ${escapeHtml(res.apartment)}
      ${res.job ? ` • ${escapeHtml(res.job)}` : ""}
    </p>
    
    <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 20px;">
      ${isSelf ? `
        <div style="background: rgba(99, 102, 241, 0.08); padding: 12px; border-radius: 8px; border: 1px dashed var(--primary); text-align: center; font-weight: bold; color: var(--ink);">
          هذه شقتك الخاصة 🏠
        </div>
      ` : `
        <button class="primary-btn wide-btn" type="button" id="dialogChatBtn" data-uid="${escapeHtml(res.uid)}" data-name="${escapeHtml(res.name)}">
          💬 بدء شات خاص
        </button>
        
        ${isPhoneRevealed ? `
          <div style="background: rgba(20, 184, 166, 0.08); padding: 12px; border-radius: 8px; border: 1px solid rgba(20, 184, 166, 0.2); display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span>📱 رقم الهاتف:</span>
              <strong style="color: var(--secondary); font-size: 16px;">${escapeHtml(reveal.phone || res.phone)}</strong>
            </div>
            <div style="display: flex; gap: 8px; margin-top: 4px;">
              <a href="tel:${escapeHtml(reveal.phone || res.phone)}" class="primary-btn" style="flex: 1; text-decoration: none; text-align: center; display: inline-flex; align-items: center; justify-content: center; min-height: 40px;">
                📞 اتصال
              </a>
              <a href="https://wa.me/20${escapeHtml((reveal.phone || res.phone).replace(/^0/, ""))}" target="_blank" class="primary-btn" style="flex: 1; text-decoration: none; text-align: center; display: inline-flex; align-items: center; justify-content: center; background: #25d366; color: #fff; font-weight: bold; min-height: 40px;">
                💬 واتساب
              </a>
            </div>
          </div>
        ` : `
          <button class="ghost-btn wide-btn" type="button" id="dialogRequestPhoneBtn" data-uid="${escapeHtml(res.uid)}">
            📱 طلب رقم الموبايل
          </button>
        `}
      `}
      
      <button class="ghost-btn wide-btn" type="button" id="closeDetailDialogBtn" style="margin-top: 8px; border-color: transparent;">
        إغلاق
      </button>
    </div>
  `;
  refs.neighborDetailDialog.showModal();
}

function openPhoneRequest(uid) {
  const target = state.neighbors.find((item) => item.uid === uid);
  if (!target) return;
  state.selectedPhoneTarget = target;
  refs.phoneRequestTarget.textContent = `الجار: ${target.name}، شقة ${target.apartment}`;
  refs.phoneRequestReason.value = "";
  refs.phoneRequestDialog.showModal();
}

async function submitPhoneRequest(event) {
  event.preventDefault();
  const target = state.selectedPhoneTarget;
  const reason = refs.phoneRequestReason.value.trim();
  if (!target || !state.resident) return;
  if (reason.length < 5) return toast("اكتب سبب واضح للطلب", "error");

  try {
    const requestRef = db.ref("phoneRequests").push();
    await requestRef.set({
      requesterUid: state.resident.uid,
      requesterName: state.resident.name,
      requesterApartment: state.resident.apartment,
      requesterScope: state.resident.scope,
      targetUid: target.uid,
      targetName: target.name,
      targetApartment: target.apartment,
      targetScope: target.scope,
      reason,
      status: "pending",
      createdAt: TS
    });

    const notificationKey = db.ref(`notifications/${target.uid}`).push().key;
    await db.ref(`notifications/${target.uid}/${notificationKey}`).set({
      title: "طلب رقم موبايل جديد",
      body: `الساكن ${state.resident.name} (شقة ${state.resident.apartment}) يطلب رقم هاتفك للسبب التالي: ${reason}`,
      createdAt: TS,
      seen: false,
      type: "phone_request"
    });

    refs.phoneRequestDialog.close();
    toast("تم إرسال الطلب للجار مباشرة");
  } catch (error) {
    firebaseError(error);
  }
}

function renderChat(messages) {
  if (!messages.length) {
    refs.chatMessages.innerHTML = `<div class="empty-state">لا توجد رسائل بعد. كن أول من يكتب!</div>`;
    return;
  }
  refs.chatMessages.innerHTML = messages.map(renderChatMessage).join("");
  refs.chatMessages.scrollTop = refs.chatMessages.scrollHeight;
}

function renderChatMessage(message) {
  const mine = message.uid === state.resident?.uid;
  const text = escapeHtml(message.text || "").replace(/\n/g, "<br>");
  return `
    <article class="chat-message ${mine ? "me" : ""}">
      <header>
        <strong>شقة ${escapeHtml(message.apartment || "-")}</strong>
        <span>${formatDate(message.createdAt)}</span>
      </header>
      <p>${text}</p>
    </article>
  `;
}

async function sendChatMessage(event) {
  event.preventDefault();
  const text = refs.chatInput.value.trim();
  if (!text || !state.resident || state.resident.status === "blocked") return;
  try {
    await db.ref(`chats/${state.resident.scope}/messages`).push({
      uid: state.resident.uid,
      apartment: state.resident.apartment,
      text,
      createdAt: TS
    });
    refs.chatInput.value = "";
  } catch (error) {
    firebaseError(error);
  }
}

// Private Chat Logic
function renderPrivateChatsBadge() {
  const totalUnread = state.userPrivateChats.reduce((sum, chat) => sum + (chat.unreadCount || 0), 0);
  
  // Desktop badge
  const badge = refs.privateChatsBadge;
  if (badge) {
    if (totalUnread > 0) {
      badge.textContent = totalUnread;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  }

  // Mobile bottom nav badge
  const mobileBadge = refs.mobilePrivateChatsBadge;
  if (mobileBadge) {
    if (totalUnread > 0) {
      mobileBadge.textContent = totalUnread;
      mobileBadge.classList.remove("hidden");
    } else {
      mobileBadge.classList.add("hidden");
    }
  }

  // Aggregated updates
  updateBadges();
}

function renderConversationsList() {
  if (!state.userPrivateChats.length) {
    refs.conversationsList.innerHTML = `<div class="empty-state" style="padding: 20px 10px;">لا توجد محادثات نشطة</div>`;
    return;
  }
  
  refs.conversationsList.innerHTML = state.userPrivateChats.map(chat => {
    const isActive = state.currentPrivateChatUid === chat.otherUid;
    const hasUnread = (chat.unreadCount || 0) > 0;
    return `
      <div class="conversation-item ${isActive ? "active" : ""} ${hasUnread ? "unread" : ""}" data-uid="${escapeHtml(chat.otherUid)}" data-name="${escapeHtml(chat.otherName)}">
        <div class="conversation-info">
          <div class="conversation-name-row">
            <strong class="conversation-name">${escapeHtml(chat.otherName)}</strong>
            <span class="conversation-time">${formatDate(chat.updatedAt)}</span>
          </div>
          <div class="conversation-msg-row">
            <span class="conversation-last-msg">${escapeHtml(chat.lastMessage || "")}</span>
            ${hasUnread ? `<span class="conversation-badge">${chat.unreadCount}</span>` : ""}
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function openPrivateChat(targetUid, targetName) {
  if (!state.resident) return;
  // 1. Switch to Private Chats tab
  switchTab(".nav-item", "#residentDashboard .tab-panel", "privateChatsPanel");
  
  // 2. Set active state
  state.currentPrivateChatUid = targetUid;
  state.currentPrivateChatName = targetName;
  
  // Update header in UI
  const targetNeighbor = state.neighbors.find(n => n.uid === targetUid);
  const apartmentStr = targetNeighbor ? `(شقة ${targetNeighbor.apartment})` : '';
  refs.activeChatName.textContent = `${targetName} ${apartmentStr}`;
  
  // Show message area, hide empty state
  show(refs.activeConversationEmpty, false);
  show(refs.activeConversationContent, true);
  
  // On mobile, slide in details
  const layout = document.querySelector(".private-chats-layout");
  if (layout) layout.classList.add("chat-open");
  
  // Clear any existing listener
  if (state.privateChatListener) {
    state.privateChatListener.ref.off("value", state.privateChatListener.cb);
  }

  const uids = [state.resident.uid, targetUid].sort();
  const chatId = `${uids[0]}_${uids[1]}`;

  const chatQuery = db.ref(`privateChats/${chatId}/messages`).limitToLast(80);
  const cb = chatQuery.on("value", async (snapshot) => {
    let msgs = objectToArray(snapshot.val()).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

    // Filter out messages soft-deleted by this user
    try {
      const deletedSnap = await db.ref(`privateChatDeletions/${state.resident.uid}/${chatId}`).once("value");
      const deleted = deletedSnap.val() || {};
      msgs = msgs.filter(m => !deleted[m.id]);
    } catch (_) {}

    if (!msgs.length) {
      refs.activeChatMessages.innerHTML = `<div class="empty-state">لا توجد رسائل سابقة. ابدأ المحادثة الآن!</div>`;
    } else {
      refs.activeChatMessages.innerHTML = msgs.map(renderPrivateChatMessageItem).join("");
      refs.activeChatMessages.scrollTop = refs.activeChatMessages.scrollHeight;
    }
  });

  state.privateChatListener = { ref: chatQuery, cb };

  // Reset unread count in DB
  db.ref(`userPrivateChats/${state.resident.uid}/${targetUid}/unreadCount`).set(0);

  // Re-render conversation list items to update active styling
  renderConversationsList();
}


function renderPrivateChatMessageItem(message) {
  const mine = message.uid === state.resident?.uid;
  const text = escapeHtml(message.text || "").replace(/\n/g, "<br>");

  // Build chatId for delete action
  const targetUid = state.currentPrivateChatUid || "";
  const uids = [state.resident?.uid || "", targetUid].sort();
  const chatId = `${uids[0]}_${uids[1]}`;

  return `
    <article class="chat-message ${mine ? "me" : ""}" data-msg-id="${escapeHtml(message.id)}" data-chat-id="${escapeHtml(chatId)}">
      <header>
        <strong>${mine ? "أنا" : "الجار"}</strong>
        <span>${formatDate(message.createdAt)}</span>
        ${mine ? `<button class="msg-delete-btn" data-action="delete-private-msg" data-id="${escapeHtml(message.id)}" data-chat="${escapeHtml(chatId)}" title="حذف الرسالة من عندي">🗑️</button>` : ""}
      </header>
      <p class="chat-text">${text}</p>
    </article>
  `;
}

async function deletePrivateChatMessage(chatId, msgId) {
  if (!state.resident) return;
  // Store the deletion record under the user's own private deletion list
  // The message stays in the DB for the other party, but we mark it hidden for this user
  try {
    await db.ref(`privateChatDeletions/${state.resident.uid}/${chatId}/${msgId}`).set(true);
    toast("تم حذف الرسالة من عندك");
  } catch (err) {
    firebaseError(err);
  }
}


async function sendPrivateChatMessage(event) {
  event.preventDefault();
  const text = refs.activeChatInput.value.trim();
  if (!text || !state.resident || !state.currentPrivateChatUid) return;
  
  const senderUid = state.resident.uid;
  const receiverUid = state.currentPrivateChatUid;
  
  const uids = [senderUid, receiverUid].sort();
  const chatId = `${uids[0]}_${uids[1]}`;
  
  // Find receiver details from our neighbors list
  const receiverNeighbor = state.neighbors.find(n => n.uid === receiverUid) || {};
  const receiverName = receiverNeighbor.name || "جار";
  const receiverApartment = receiverNeighbor.apartment || "-";
  
  try {
    const updates = {};
    
    // 1. Push message
    const msgRef = db.ref(`privateChats/${chatId}/messages`).push();
    updates[`privateChats/${chatId}/messages/${msgRef.key}`] = {
      uid: senderUid,
      apartment: state.resident.apartment || "-",
      text,
      createdAt: TS
    };
    
    // 2. Update A's (sender) conversation item
    updates[`userPrivateChats/${senderUid}/${receiverUid}`] = {
      otherUid: receiverUid,
      otherName: receiverName,
      otherApartment: receiverApartment,
      lastMessage: text,
      updatedAt: TS,
      unreadCount: 0
    };
    
    // 3. Update B's (receiver) conversation item
    updates[`userPrivateChats/${receiverUid}/${senderUid}`] = {
      otherUid: senderUid,
      otherName: state.resident.name,
      otherApartment: state.resident.apartment || "-",
      lastMessage: text,
      updatedAt: TS,
      unreadCount: firebase.database.ServerValue.increment(1)
    };
    
    // 4. Send standard push notification in the DB
    const notificationKey = db.ref(`notifications/${receiverUid}`).push().key;
    updates[`notifications/${receiverUid}/${notificationKey}`] = {
      title: "رسالة خاصة جديدة",
      body: `الساكن ${state.resident.name} أرسل لك رسالة خاصة.`,
      createdAt: TS,
      seen: false,
      type: "chat"
    };
    
    await db.ref().update(updates);
    refs.activeChatInput.value = "";
  } catch (error) {
    firebaseError(error);
  }
}

async function reportPrivateChatAbuse() {
  const targetUid = state.currentPrivateChatUid;
  if (!targetUid || !state.resident) {
    console.warn("Abuse report aborted: targetUid or resident is null", targetUid, state.resident);
    return;
  }
  
  const targetNeighbor = state.neighbors.find(n => n.uid === targetUid) || {};
  const targetName = targetNeighbor.name || state.currentPrivateChatName || "جار";
  const targetApartment = targetNeighbor.apartment || "-";
  
  if (!confirm(`هل تريد إبلاغ الإدارة عن إساءة في هذا الشات الخاص مع ${targetName}؟ سيتمكن الأدمن من مراجعة الشات لاتخاذ الإجراء المناسب.`)) return;
  
  const uids = [state.resident.uid, targetUid].sort();
  const chatId = `${uids[0]}_${uids[1]}`;
  
  try {
    const reportRef = db.ref("reports").push();
    await reportRef.set({
      id: reportRef.key,
      reporterUid: state.resident.uid,
      reporterName: state.resident.name,
      reporterApartment: state.resident.apartment || "-",
      reportedUid: targetUid,
      reportedName: targetName,
      reportedApartment: targetApartment,
      chatId,
      createdAt: TS,
      status: "pending"
    });
    toast("تم إرسال بلاغ الإساءة للإدارة، وسيتم مراجعته فوراً");
  } catch (error) {
    firebaseError(error);
  }
}

window.openPrivateChat = openPrivateChat;

function respondToPeerPhoneRequest(requestId, requesterUid, status) {
  const updates = {};
  updates[`phoneRequests/${requestId}/status`] = status;
  if (status === "approved") {
    updates[`phoneReveals/${requesterUid}/${state.resident.uid}`] = { phone: state.resident.phone, name: state.resident.name };
  }
  
  const notificationKey = db.ref(`notifications/${requesterUid}`).push().key;
  updates[`notifications/${requesterUid}/${notificationKey}`] = {
    title: "رد على طلب الموبايل",
    body: `قام الساكن ${state.resident.name} بـ ${status === "approved" ? "الموافقة على" : "رفض"} طلبك.`,
    createdAt: firebase.database.ServerValue.TIMESTAMP,
    seen: false,
    type: "status"
  };

  db.ref().update(updates).then(() => {
    toast(`تم ${status === "approved" ? "الموافقة" : "الرفض"} بنجاح`);
  }).catch(firebaseError);
}

window.respondToPeerPhoneRequest = respondToPeerPhoneRequest;

function renderResidentRequests() {
  const incoming = state.incomingRequests || [];
  const outgoing = state.outgoingRequests || [];
  
  let html = '';
  
  if (incoming.length > 0) {
    html += `<h4>طلبات واردة لي</h4>`;
    html += incoming.map(req => `
      <article class="stack-card">
        <h3>${escapeHtml(req.requesterName || "جار")}</h3>
        <p>${escapeHtml(req.reason)}</p>
        <div class="stack-meta">
          <span>شقة ${escapeHtml(req.requesterApartment || "-")}</span>
          <span>${formatDate(req.createdAt)}</span>
          ${req.status === "pending" ? `
            <div style="margin-right: auto; display:flex; gap:8px;">
              <button class="primary-btn mini-btn" data-request-peer-action="approved" data-request-id="${req.id}" data-requester-uid="${req.requesterUid}">موافق</button>
              <button class="danger-btn mini-btn" data-request-peer-action="rejected" data-request-id="${req.id}" data-requester-uid="${req.requesterUid}">رفض</button>
            </div>
          ` : `<span class="badge ${requestStatusClass(req.status)}">${statusLabel(req.status)}</span>`}
        </div>
      </article>
    `).join("");
  }
  
  if (outgoing.length > 0) {
    html += `<h4 style="margin-top:24px;">طلبات قمت بإرسالها</h4>`;
    html += outgoing.map((request) => {
      const reveal = state.phoneReveals[request.targetUid];
      return `
        <article class="stack-card">
          <h3>${escapeHtml(request.targetName || "جار")}</h3>
          <p>${escapeHtml(request.reason)}</p>
          <div class="stack-meta">
            <span class="badge ${requestStatusClass(request.status)}">${statusLabel(request.status)}</span>
            <span>شقة ${escapeHtml(request.targetApartment || "-")}</span>
            <span>${formatDate(request.createdAt)}</span>
            ${reveal?.phone ? `<span class="badge approved">الموبايل: ${escapeHtml(reveal.phone)}</span>` : ""}
          </div>
        </article>
      `;
    }).join("");
  }

  if (!html) {
    html = `<div class="empty-state">لا توجد طلبات</div>`;
  }
  
  refs.residentRequestsList.innerHTML = html;
}

function renderNotifications() {
  const unseenAlert = state.notifications.find(n => !n.seen && !state.ignoredModals.has(n.id) && (n.type === "admin-alert" || n.type === "status"));
  if (unseenAlert && !refs.notificationModal.open) {
    state.currentPopupNotificationId = unseenAlert.id;
    refs.notificationModalTitle.textContent = unseenAlert.title || "تنبيه من الإدارة";
    refs.notificationModalBody.textContent = unseenAlert.body || "";
    refs.notificationModal.showModal();
  }

  if (!state.notifications.length) {
    refs.notificationsList.innerHTML = `<div class="empty-state">لا توجد تنبيهات</div>`;
    return;
  }

  refs.notificationsList.innerHTML = state.notifications.map((item) => `
    <article class="stack-card">
      <h3>${escapeHtml(item.title || "تنبيه")}</h3>
      <p>${escapeHtml(item.body || "")}</p>
      <div class="stack-meta">
        <span>${formatDate(item.createdAt)}</span>
        ${item.seen ? `<span class="badge approved">تمت القراءة</span>` : `<button class="mini-btn" type="button" data-action="seen-notification" data-id="${escapeHtml(item.id)}">تمت القراءة</button>`}
      </div>
    </article>
  `).join("");
}

async function markNotificationSeen(id) {
  try {
    await db.ref(`notifications/${state.resident.uid}/${id}`).update({ seen: true, seenAt: TS });
  } catch (error) {
    firebaseError(error);
  }
}

function renderAdminGate() {
  const canShowDashboard = state.adminUnlocked;
  show(refs.adminLoginPanel, !canShowDashboard);
  show(refs.adminDashboard, canShowDashboard);
  refs.adminSetupHint.textContent = "";
  if (canShowDashboard) {
    startAdminRealtime();
  } else {
    clearListeners(state.adminListeners);
  }
}

async function handleAdminLogin(event) {
  event.preventDefault();
  const password = refs.adminPassword.value;
  if (password === ADMIN_PIN) {
    state.adminUnlocked = true;
    sessionStorage.setItem("adminUnlocked", "true");
    refs.adminPassword.value = "";
    refs.adminSetupHint.textContent = "";
    renderShell();
    toast("تم فتح لوحة الإدارة بنجاح");
  } else {
    refs.adminSetupHint.textContent = "رمز المرور غير صحيح";
  }
}

function startAdminRealtime() {
  if (state.adminListeners.length) return;
  addListener(state.adminListeners, db.ref("residents"), "value", (snapshot) => {
    state.adminResidents = snapshot.val() || {};
    renderAdminResidents();
    renderAlertResidentOptions();
    renderAdminStats();
    renderAdminReports();
    renderAdminPrivateChats();
    // Re-render admin dues table if it is loaded
    if (state.activeAdminDuesScope) {
      renderAdminDuesTable();
    }
  });

  addListener(state.adminListeners, db.ref("phoneRequests"), "value", (snapshot) => {
    state.adminPhoneRequests = snapshot.val() || {};
    renderAdminPhoneRequests();
    renderAdminStats();
  });

  addListener(state.adminListeners, db.ref("reports"), "value", (snapshot) => {
    state.adminReports = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    renderAdminReports();
    renderAdminReportsBadge();
  });

  addListener(state.adminListeners, db.ref("privateChats"), "value", (snapshot) => {
    state.adminPrivateChats = snapshot.val() || {};
    renderAdminPrivateChats();
  });

  addListener(state.adminListeners, db.ref("adminHiddenChats"), "value", (snapshot) => {
    state.adminHiddenChats = snapshot.val() || {};
    renderAdminPrivateChats();
  });

  // Admin maintenance complaints listener
  addListener(state.adminListeners, db.ref("maintenanceRequests"), "value", (snapshot) => {
    state.adminMaintenanceRequests = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    renderAdminMaintenance();
  });

  // Admin polls listener
  addListener(state.adminListeners, db.ref("polls"), "value", (snapshot) => {
    state.adminPolls = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    renderAdminPolls();
  });

  // Admin marketplace ads listener - split pending vs approved
  addListener(state.adminListeners, db.ref("marketplace"), "value", (snapshot) => {
    const all = objectToArray(snapshot.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    state.adminMarketplacePending = all.filter(ad => ad.status === "pending");
    state.adminMarketplaceAds = all.filter(ad => ad.status === "approved");
    renderAdminMarketplace();
  });

  // Admin marketplace settings listener
  addListener(state.adminListeners, db.ref("settings/marketplace"), "value", (snapshot) => {
    if (snapshot.exists()) {
      const s = snapshot.val();
      state.marketplaceSettings = {
        dailyLimit: s.dailyLimit ?? 2,
        weeklyLimit: s.weeklyLimit ?? 5,
        monthlyLimit: s.monthlyLimit ?? 15
      };
    }
    // Populate inputs
    if (refs.marketplaceDailyLimit) refs.marketplaceDailyLimit.value = state.marketplaceSettings.dailyLimit;
    if (refs.marketplaceWeeklyLimit) refs.marketplaceWeeklyLimit.value = state.marketplaceSettings.weeklyLimit;
    if (refs.marketplaceMonthlyLimit) refs.marketplaceMonthlyLimit.value = state.marketplaceSettings.monthlyLimit;
  });
}

function renderAdminStats() {
  const residents = Object.values(state.adminResidents);
  const requests = Object.values(state.adminPhoneRequests);
  refs.adminResidentsCount.textContent = residents.length;
  refs.adminBlockedCount.textContent = residents.filter((item) => item.status === "blocked").length;
  refs.adminPendingCount.textContent = requests.filter((item) => item.status === "pending").length;
}

function filterAdminResidents() {
  const query = refs.adminSearch.value.trim().toLowerCase();
  const area = refs.adminAreaFilter.value;
  return Object.values(state.adminResidents)
    .filter((item) => !area || item.areaKey === area)
    .filter((item) => {
      const text = `${item.name} ${item.nationalId} ${item.phone} ${item.areaName} ${item.building} ${item.apartment}`.toLowerCase();
      return !query || text.includes(query);
    })
    .sort((a, b) => String(a.areaKey || "").localeCompare(String(b.areaKey || "")) || Number(a.building || 0) - Number(b.building || 0) || sortByApartment(a, b));
}

function renderAdminResidents() {
  const rows = filterAdminResidents();
  if (!rows.length) {
    refs.adminResidentsTable.innerHTML = `<div class="empty-state">لا توجد بيانات مطابقة</div>`;
    return;
  }

  // Group by scope (areaKey + building)
  const grouped = {};
  rows.forEach((item) => {
    const scope = item.scope || `${item.areaKey || "unknown"}-${item.building || "unknown"}`;
    if (!grouped[scope]) {
      grouped[scope] = {
        areaName: item.areaName || areaName(item.areaKey),
        building: item.building || "-",
        residents: []
      };
    }
    grouped[scope].residents.push(item);
  });

  // Sort grouped keys by area and building number
  const sortedScopes = Object.keys(grouped).sort((a, b) => {
    const gA = grouped[a];
    const gB = grouped[b];
    const areaCompare = String(gA.areaName).localeCompare(String(gB.areaName), "ar");
    if (areaCompare !== 0) return areaCompare;
    return Number(gA.building) - Number(gB.building);
  });

  refs.adminResidentsTable.innerHTML = sortedScopes.map((scopeKey) => {
    const group = grouped[scopeKey];
    
    // Group residents in this building by floor and slot
    const residentsMap = {};
    group.residents.forEach(item => {
      const loc = getFloorAndSlot(item.apartment);
      if (loc) {
        const key = `${loc.floor}-${loc.slot}`;
        if (!residentsMap[key]) residentsMap[key] = [];
        residentsMap[key].push(item);
      }
    });

    // Determine apartment numbering format dynamically from the group
    let formatType = "digits";
    const firstResWithApt = group.residents.find(r => r.apartment);
    if (firstResWithApt) {
      const apt = Number(firstResWithApt.apartment);
      if (apt >= 100) formatType = "hundreds";
      else if (apt >= 10) formatType = "tens";
    }
    
    function getDefaultAptNum(floor, slot) {
      if (formatType === "hundreds") return floor * 100 + slot;
      if (formatType === "tens") return floor * 10 + slot;
      return (floor - 1) * 4 + slot;
    }

    let buildingGridHtml = "";
    
    // Render building floors from top (6) to bottom (1)
    for (let f = 6; f >= 1; f--) {
      let apartmentsHtml = "";
      
      // 4 slots per floor
      for (let s = 1; s <= 4; s++) {
        const key = `${f}-${s}`;
        const residents = residentsMap[key] || [];
        const isOccupied = residents.length > 0;
        const primaryRes = isOccupied ? residents[0] : null;
        
        let classes = ["apt-box"];
        let aptLabel = getDefaultAptNum(f, s);
        let residentName = "شاغرة";
        let dataUidAttr = "";
        
        if (isOccupied) {
          classes.push("occupied");
          aptLabel = primaryRes.apartment;
          residentName = primaryRes.name;
          dataUidAttr = `data-uid="${escapeHtml(primaryRes.uid)}"`;
          
          if (primaryRes.status === "blocked") {
            classes.push("blocked-resident");
            residentName = `🚫 ${primaryRes.name}`;
          } else if (primaryRes.role === "building_admin") {
            classes.push("building-admin-resident");
            residentName = `👑 ${primaryRes.name}`;
          }
        }
        
        apartmentsHtml += `
          <div class="${classes.join(" ")}" ${dataUidAttr} title="شقة ${escapeHtml(aptLabel)}: ${escapeHtml(residentName)}">
            <div class="apt-box-top">
              <span class="apt-num">${escapeHtml(aptLabel)}</span>
              ${isOccupied ? `<span class="apt-chat-icon">⚙️</span>` : ""}
            </div>
            <span class="apt-resident-name">${escapeHtml(residentName)}</span>
          </div>
        `;
      }
      
      buildingGridHtml += `
        <div class="floor-row">
          <div class="floor-label">الدور ${f}</div>
          <div class="apartments-row">
            ${apartmentsHtml}
          </div>
        </div>
      `;
    }

    return `
      <section class="admin-building-card collapsed">
        <header class="admin-building-header">
          <h4>
            <span class="collapse-arrow" style="font-size: 10px; transition: transform 0.2s; display: inline-block;">▼</span>
            🏢 ${escapeHtml(group.areaName)} - عمارة ${escapeHtml(group.building)}
          </h4>
          <span class="building-badge">${group.residents.length} ساكن مسجل</span>
        </header>
        <div class="admin-building-content" style="padding: 20px; display: flex; justify-content: center; background: rgba(0,0,0,0.15);">
          <div class="building-container-wrapper" style="margin: 0; max-width: 500px; backdrop-filter: none; background: transparent; border: none; box-shadow: none; padding: 0;">
            <div class="building-roof"></div>
            <div class="building-grid">
              ${buildingGridHtml}
            </div>
            <div class="building-ground"></div>
          </div>
        </div>
      </section>
    `;
  }).join("");
}

function showAdminResidentConsole(uid) {
  const res = state.adminResidents[uid];
  if (!res) return;

  const title = getGenderTitle(res.nationalId);
  const roleLabel = res.role === "building_admin" ? "أدمن عمارة 👑" : "ساكن عادي 👤";
  const statusLabelText = res.status === "blocked" ? "محظور 🚫" : "نشط ✅";

  refs.neighborDetailCard.innerHTML = `
    <h3 style="margin-bottom: 4px;">إدارة حساب الساكن</h3>
    <p style="font-size: 14px; color: var(--muted); margin-bottom: 16px;">
      ${escapeHtml(title)} ${escapeHtml(res.name)} • شقة ${escapeHtml(res.apartment)} • ${escapeHtml(roleLabel)}
    </p>
    
    <div style="background: rgba(255,255,255,0.02); padding: 12px; border-radius: 8px; border: 1px solid var(--surface-border); display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px; margin-bottom: 20px;">
      <div><strong>الرقم القومي:</strong></div>
      <div style="text-align: left; direction: ltr;">${escapeHtml(res.nationalId)}</div>
      
      <div><strong>رقم الموبايل:</strong></div>
      <div style="text-align: left; direction: ltr;">${escapeHtml(res.phone || "-")}</div>
      
      <div><strong>كلمة المرور:</strong></div>
      <div style="text-align: left; direction: ltr; font-weight: bold; color: var(--secondary); letter-spacing: 1px;">${escapeHtml(res.password || "---")}</div>
      
      <div><strong>الحالة:</strong></div>
      <div style="text-align: left; color: ${res.status === 'blocked' ? 'var(--danger)' : 'var(--success)'};">${statusLabelText}</div>

      <div><strong>تاريخ التسجيل:</strong></div>
      <div style="text-align: left; font-size: 11px;">${formatDate(res.createdAt)}</div>
    </div>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
      <button class="primary-btn" type="button" data-admin-console-action="edit" data-uid="${escapeHtml(res.uid)}">
        ✏️ تعديل البيانات
      </button>
      
      <button class="primary-btn" type="button" data-admin-console-action="force_password" data-uid="${escapeHtml(res.uid)}">
        🔑 تغيير الباسورد
      </button>

      <button class="primary-btn" type="button" data-admin-console-action="notify" data-uid="${escapeHtml(res.uid)}">
        🔔 إرسال تنبيه
      </button>
      
      <button class="primary-btn" type="button" data-admin-console-action="toggle_role" data-uid="${escapeHtml(res.uid)}" style="background: ${res.role === 'building_admin' ? 'var(--amber-soft)' : 'rgba(255,255,255,0.05)'}; color: ${res.role === 'building_admin' ? 'var(--amber)' : 'var(--ink)'};">
        👑 ${res.role === "building_admin" ? "تنزيل لساكن" : "ترقية لأدمن عمارة"}
      </button>

      <button class="danger-btn" type="button" data-admin-console-action="block" data-uid="${escapeHtml(res.uid)}" style="grid-column: span 2;">
        🚫 ${res.status === "blocked" ? "إلغاء حظر الحساب" : "حظر الحساب"}
      </button>

      <button class="danger-btn" type="button" data-admin-console-action="delete" data-uid="${escapeHtml(res.uid)}" style="grid-column: span 2; background: rgba(225, 29, 72, 0.15); color: var(--danger); border: 1px solid var(--danger);">
        🗑️ حذف الحساب وقفل الرقم القومي
      </button>
      
      <button class="danger-btn" type="button" data-admin-console-action="reset" data-uid="${escapeHtml(res.uid)}" style="grid-column: span 2; background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3);">
        🔄 إلغاء تسجيل الحساب (للتسجيل من جديد)
      </button>
      
      <button class="ghost-btn" type="button" id="closeDetailDialogBtn" style="grid-column: span 2; margin-top: 8px; border-color: transparent;">
        إغلاق
      </button>
    </div>
  `;
  refs.neighborDetailDialog.showModal();
}

function renderAlertResidentOptions() {
  const residents = Object.values(state.adminResidents)
    .filter((item) => item.status !== "blocked")
    .sort(sortByApartment);
  refs.alertResident.innerHTML = residents.map((item) => `
    <option value="${escapeHtml(item.uid)}">${escapeHtml(item.name)} - ${escapeHtml(item.areaName || areaName(item.areaKey))} عمارة ${escapeHtml(item.building)} شقة ${escapeHtml(item.apartment)}</option>
  `).join("");
}

function renderAdminPhoneRequests() {
  const requests = objectToArray(state.adminPhoneRequests).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  if (!requests.length) {
    refs.adminPhoneRequestsList.innerHTML = `<div class="empty-state">لا توجد طلبات أرقام</div>`;
    return;
  }

  refs.adminPhoneRequestsList.innerHTML = requests.map((request) => `
    <article class="stack-card">
      <h3>طلب رقم ${escapeHtml(request.targetName || "جار")}</h3>
      <p>${escapeHtml(request.reason || "")}</p>
      <div class="stack-meta">
        <span>الطالب: ${escapeHtml(request.requesterName || "-")} شقة ${escapeHtml(request.requesterApartment || "-")}</span>
        <span>المطلوب: شقة ${escapeHtml(request.targetApartment || "-")}</span>
        <span>${formatDate(request.createdAt)}</span>
        <span class="badge ${requestStatusClass(request.status)}">${statusLabel(request.status)}</span>
      </div>
      <div class="row-actions" style="margin-top: 12px; justify-content: space-between; width: 100%;">
        ${request.status === "pending" ? `
          <div style="display: flex; gap: 6px;">
            <button class="mini-btn" type="button" data-request-action="approve" data-id="${escapeHtml(request.id)}">موافقة</button>
            <button class="danger-btn mini-btn" type="button" data-request-action="reject" data-id="${escapeHtml(request.id)}">رفض</button>
          </div>
        ` : "<span></span>"}
        <button class="danger-btn mini-btn" type="button" data-request-action="delete" data-id="${escapeHtml(request.id)}" style="margin-right: auto;">🗑️ حذف</button>
      </div>
    </article>
  `).join("");
}

async function approvePhoneRequest(id) {
  const request = state.adminPhoneRequests[id];
  if (!request) return;
  const target = state.adminResidents[request.targetUid] || (await db.ref(`residents/${request.targetUid}`).once("value")).val();
  if (!target?.phone) return toast("لا يوجد رقم موبايل محفوظ لهذا الساكن", "error");

  const notificationKey = db.ref(`notifications/${request.requesterUid}`).push().key;
  const updates = {
    [`phoneRequests/${id}/status`]: "approved",
    [`phoneRequests/${id}/reviewedAt`]: TS,
    [`phoneRequests/${id}/reviewedBy`]: "admin",
    [`phoneReveals/${request.requesterUid}/${request.targetUid}`]: {
      phone: target.phone,
      name: target.name,
      apartment: target.apartment,
      approvedAt: TS
    },
    [`notifications/${request.requesterUid}/${notificationKey}`]: {
      title: "تمت الموافقة على طلب رقم الموبايل",
      body: `تمت الموافقة على طلب رقم موبايل ${target.name} شقة ${target.apartment}.`,
      createdAt: TS,
      seen: false,
      type: "phone-approved"
    }
  };

  try {
    await db.ref().update(updates);
    toast("تمت الموافقة وإرسال الرقم للساكن");
  } catch (error) {
    firebaseError(error);
  }
}

async function rejectPhoneRequest(id) {
  const request = state.adminPhoneRequests[id];
  if (!request) return;
  const notificationKey = db.ref(`notifications/${request.requesterUid}`).push().key;
  try {
    await db.ref().update({
      [`phoneRequests/${id}/status`]: "rejected",
      [`phoneRequests/${id}/reviewedAt`]: TS,
      [`phoneRequests/${id}/reviewedBy`]: "admin",
      [`notifications/${request.requesterUid}/${notificationKey}`]: {
        title: "تم رفض طلب رقم الموبايل",
        body: `تم رفض طلب رقم موبايل شقة ${request.targetApartment || "-"}.`,
        createdAt: TS,
        seen: false,
        type: "phone-rejected"
      }
    });
    toast("تم رفض الطلب");
  } catch (error) {
    firebaseError(error);
  }
}

async function deletePhoneRequest(id) {
  if (!confirm("هل تريد حذف هذا الطلب نهائياً من قاعدة البيانات؟")) return;
  try {
    await db.ref(`phoneRequests/${id}`).remove();
    toast("تم حذف الطلب بنجاح");
  } catch (error) {
    firebaseError(error);
  }
}

async function deleteAbuseReport(id) {
  if (!confirm("هل تريد حذف هذا البلاغ نهائياً؟")) return;
  try {
    await db.ref(`reports/${id}`).remove();
    toast("تم حذف البلاغ بنجاح");
  } catch (error) {
    firebaseError(error);
  }
}

async function ensureNationalIdAvailable(nationalId, uid) {
  const snapshot = await db.ref(`nationalIds/${nationalId}`).once("value");
  const existingUid = snapshot.val();
  if (existingUid && existingUid !== uid) {
    throw new Error("الرقم القومي مسجل لساكن آخر");
  }
}

async function saveResident(uid, values, oldRecord = {}, options = {}) {
  validateResidentValues(values);
  const nationalId = digitsOnly(values.nationalId);
  const oldNationalId = oldRecord.nationalId;
  await ensureNationalIdAvailable(nationalId, uid);

  const record = buildResidentRecord(uid, values, oldRecord);
  const updates = {
    [`residents/${uid}`]: record,
    [`publicResidents/${uid}`]: publicProfileFrom(record),
    [`nationalIds/${nationalId}`]: uid
  };
  if (oldNationalId && oldNationalId !== nationalId) {
    updates[`nationalIds/${oldNationalId}`] = null;
  }
  if (options.notify) {
    const notificationKey = db.ref(`notifications/${uid}`).push().key;
    updates[`notifications/${uid}/${notificationKey}`] = {
      title: "تم تحديث بياناتك",
      body: "تم تعديل بيانات السكن بواسطة الأدمن.",
      createdAt: TS,
      seen: false,
      type: "profile-updated"
    };
  }
  await db.ref().update(updates);
}

function openResidentEditor(record, context) {
  state.editorContext = context;
  const isAdd = context === "admin-add" || context === "building-admin-add";
  const isSelf = context === "self";
  refs.residentEditorTitle.textContent = isAdd ? "إضافة ساكن" : isSelf ? "تعديل بياناتي" : "تعديل بيانات الساكن";
  refs.editorUid.value = record?.uid || "";
  refs.editorName.value = record?.name || "";
  refs.editorNationalId.value = record?.nationalId || "";
  refs.editorPhone.value = record?.phone || "";
  refs.editorJob.value = record?.job || "";
  refs.editorArea.value = record?.areaKey || "zahraa";
  refs.editorBuilding.value = record?.building || "";
  refs.editorApartment.value = record?.apartment || "";
  refs.editorStatus.value = record?.status || "active";
  refs.editorNationalId.disabled = isSelf || !isAdd;
  refs.editorName.disabled = isSelf;
  
  refs.editorPhone.parentElement.classList.toggle("hidden", isSelf);
  refs.editorJob.parentElement.classList.toggle("hidden", isSelf);
  refs.editorArea.parentElement.classList.toggle("hidden", isSelf);
  refs.editorBuilding.parentElement.classList.toggle("hidden", isSelf);
  refs.editorApartment.parentElement.classList.toggle("hidden", isSelf);
  refs.editorStatusLabel.classList.toggle("hidden", isSelf);
  
  const showPassword = isSelf || isAdd;
  refs.editorPasswordLabel.classList.toggle("hidden", !showPassword);
  refs.editorPassword.value = "";
  if (isAdd) {
    refs.editorPassword.placeholder = "أرقام فقط (مطلوب)";
  } else {
    refs.editorPassword.placeholder = isSelf ? "أرقام فقط (اختياري للتحديث)" : "أرقام فقط";
  }

  refs.editorArea.disabled = isSelf || context === "building-admin-add";
  refs.editorBuilding.disabled = isSelf || context === "building-admin-add";
  
  if (context === "building-admin-add" && state.resident) {
    refs.editorArea.value = state.resident.areaKey;
    refs.editorBuilding.value = state.resident.building;
  }

  refs.residentEditorDialog.showModal();
}

async function handleEditorSave(event) {
  event.preventDefault();
  try {
    const values = readEditorValues();
    const context = state.editorContext;
    if (context === "self") {
      const oldRecord = state.resident;
      // When self, only update password. Re-read old values for everything else.
      const newVals = { ...oldRecord };
      if (values.password) {
        newVals.password = values.password;
      }
      await saveResident(state.resident.uid, newVals, oldRecord);
      toast("تم تحديث بياناتك بنجاح");
    } else if (context === "admin-edit") {
      const uid = refs.editorUid.value;
      const oldRecord = state.adminResidents[uid] || {};
      await saveResident(uid, values, oldRecord, { notify: true });
      toast("تم حفظ بيانات الساكن");
    } else {
      const uid = `manual_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      await saveResident(uid, values, { uid, source: "manual", email: "إضافة يدوية" });
      toast("تمت إضافة الساكن");
    }
    refs.residentEditorDialog.close();
  } catch (error) {
    firebaseError(error);
  }
}

async function toggleBlockResident(uid) {
  const record = state.adminResidents[uid];
  if (!record) return;
  const status = record.status === "blocked" ? "active" : "blocked";
  const notificationKey = db.ref(`notifications/${uid}`).push().key;
  try {
    await db.ref().update({
      [`residents/${uid}/status`]: status,
      [`residents/${uid}/updatedAt`]: TS,
      [`publicResidents/${uid}/status`]: status,
      [`publicResidents/${uid}/updatedAt`]: TS,
      [`notifications/${uid}/${notificationKey}`]: {
        title: status === "blocked" ? "تم حظر العضوية" : "تم تفعيل العضوية",
        body: status === "blocked" ? "تم إيقاف الوصول لحسابك مؤقتًا بواسطة الأدمن." : "تمت إعادة تفعيل حسابك.",
        createdAt: TS,
        seen: false,
        type: "status"
      }
    });
    toast(status === "blocked" ? "تم حظر الساكن" : "تم إلغاء الحظر");
  } catch (error) {
    firebaseError(error);
  }
}

let currentResetTargetUid = null;

function openForcePasswordReset(uid) {
  const resident = state.adminResidents[uid];
  if (!resident) return;
  currentResetTargetUid = uid;
  refs.resetPasswordTargetName.textContent = `ساكن: ${escapeHtml(resident.name)} (عمارة ${resident.building}، شقة ${resident.apartment})`;
  refs.adminNewPassword.value = "";
  refs.adminResetPasswordDialog.showModal();
}

async function handleAdminResetPassword(event) {
  event.preventDefault();
  if (!currentResetTargetUid) return;
  const newPass = refs.adminNewPassword.value.trim();
  if (!/^\d+$/.test(newPass)) return toast("كلمة المرور يجب أن تكون أرقام إنجليزية فقط", "error");

  try {
    await db.ref(`residents/${currentResetTargetUid}`).update({
      password: newPass,
      requirePasswordChange: true
    });
    await db.ref(`publicResidents/${currentResetTargetUid}`).update({
      password: newPass,
      requirePasswordChange: true
    });
    toast("تم تغيير الباسورد، سيُجبر الساكن على تغييره عند الدخول");
    refs.adminResetPasswordDialog.close();
  } catch (err) {
    firebaseError(err);
  }
}

async function resetResidentRegistration(uid) {
  const record = state.adminResidents[uid];
  if (!record) return;
  if (!confirm(`إلغاء تسجيل ${record.name}؟ هيقدر يسجل من جديد بنفس الرقم القومي.`)) return;
  try {
    await db.ref().update({
      [`residents/${uid}`]: null,
      [`publicResidents/${uid}`]: null,
      [`nationalIds/${record.nationalId}`]: null,
      [`phoneReveals/${uid}`]: null
    });
    toast("تم إلغاء التسجيل");
  } catch (error) {
    firebaseError(error);
  }
}

async function deleteResident(uid) {
  const record = state.adminResidents[uid];
  if (!record) return;
  if (!confirm(`حذف ${record.name}؟ الرقم القومي سيفضل مقفول ولن يسجل مرة أخرى إلا لو استخدمت إلغاء التسجيل.`)) return;
  try {
    await db.ref().update({
      [`deletedResidents/${uid}`]: { ...record, deletedAt: TS, deletedBy: "admin" },
      [`residents/${uid}`]: null,
      [`publicResidents/${uid}`]: null,
      [`nationalIds/${record.nationalId}`]: `locked:${uid}`,
      [`phoneReveals/${uid}`]: null
    });
    toast("تم حذف الساكن وقفل الرقم القومي");
  } catch (error) {
    firebaseError(error);
  }
}

async function openDeletedResidentsDialog() {
  refs.deletedResidentsList.innerHTML = '<div class="empty-state">جاري تحميل البيانات...</div>';
  refs.deletedResidentsDialog.showModal();
  try {
    const snap = await db.ref("deletedResidents").once("value");
    const list = snap.val() || {};
    const array = Object.keys(list).map(key => ({ uid: key, ...list[key] }));
    
    if (array.length === 0) {
      refs.deletedResidentsList.innerHTML = '<div class="empty-state">لا يوجد سكان محذوفون حالياً</div>';
      return;
    }
    
    // Sort by deletedAt desc
    array.sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
    
    refs.deletedResidentsList.innerHTML = array.map(item => {
      const area = areaLabels[item.areaKey] || item.areaKey || "-";
      const formattedDate = formatDate(item.deletedAt);
      return `
        <div class="card" style="padding: 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--surface-border); border-radius: 8px; display: flex; justify-content: space-between; align-items: center; gap: 10px;">
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <strong style="color: var(--ink); font-size: 14px;">${escapeHtml(item.name)}</strong>
            <span style="font-size: 12px; color: var(--muted);">منطقة: ${escapeHtml(area)} • عمارة ${escapeHtml(item.building)} • شقة ${escapeHtml(item.apartment)}</span>
            <span style="font-size: 11px; color: var(--muted); opacity: 0.8;">تاريخ الحذف: ${escapeHtml(formattedDate)}</span>
          </div>
          <button class="primary-btn" type="button" data-restore-uid="${escapeHtml(item.uid)}" style="min-height: 36px; padding: 6px 12px; font-size: 12px; background: var(--teal); border-color: var(--teal);">
            ↩️ استرجاع الحساب
          </button>
        </div>
      `;
    }).join("");
  } catch (error) {
    refs.deletedResidentsList.innerHTML = '<div class="empty-state" style="color: var(--danger);">فشل تحميل البيانات</div>';
    firebaseError(error);
  }
}

async function restoreResident(uid) {
  if (!confirm("هل أنت متأكد من استرجاع هذا الساكن وإعادة حسابه للوضع النشط؟")) return;
  try {
    const snap = await db.ref(`deletedResidents/${uid}`).once("value");
    const record = snap.val();
    if (!record) return toast("لم يتم العثور على الساكن في قائمة المحذوفين", "error");
    
    const nidSnap = await db.ref(`nationalIds/${record.nationalId}`).once("value");
    const existingUid = nidSnap.val();
    if (existingUid && existingUid !== uid && existingUid !== `locked:${uid}`) {
      return toast("الرقم القومي لهذا الساكن مسجل الآن لحساب آخر نشط، لا يمكن الاسترجاع حالياً.", "error");
    }
    
    const restoredRecord = { ...record };
    delete restoredRecord.deletedAt;
    delete restoredRecord.deletedBy;
    
    const updates = {
      [`residents/${uid}`]: restoredRecord,
      [`publicResidents/${uid}`]: publicProfileFrom(restoredRecord),
      [`nationalIds/${restoredRecord.nationalId}`]: uid,
      [`deletedResidents/${uid}`]: null
    };
    
    await db.ref().update(updates);
    toast("تم استرجاع الساكن بنجاح إلى القائمة النشطة.");
    
    openDeletedResidentsDialog();
  } catch (error) {
    firebaseError(error);
  }
}

function focusAlertForResident(uid) {
  const record = state.adminResidents[uid];
  if (!record) return;
  document.querySelectorAll(".admin-tab-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === "adminAlertsPanel");
  });
  document.querySelectorAll("#adminDashboard .tab-panel").forEach((panel) => {
    show(panel, panel.id === "adminAlertsPanel");
  });
  refs.alertTargetType.value = "resident";
  updateAlertTargetFields();
  refs.alertResident.value = uid;
  refs.alertTitle.value = "تنبيه من الإدارة";
  refs.alertBody.focus();
}

async function sendAdminAlert(event) {
  event.preventDefault();
  const title = refs.alertTitle.value.trim();
  const body = refs.alertBody.value.trim();
  if (!title || !body) return;

  const residents = Object.values(state.adminResidents).filter((item) => item.status !== "blocked");
  let targets = [];
  if (refs.alertTargetType.value === "all") {
    targets = residents;
  } else if (refs.alertTargetType.value === "resident") {
    targets = residents.filter((item) => item.uid === refs.alertResident.value);
  } else {
    const scope = makeScope(refs.alertArea.value, refs.alertBuilding.value);
    targets = residents.filter((item) => item.scope === scope);
  }

  if (!targets.length) return toast("لا يوجد سكان مطابقين للتنبيه", "error");

  const updates = {};
  targets.forEach((target) => {
    const key = db.ref(`notifications/${target.uid}`).push().key;
    updates[`notifications/${target.uid}/${key}`] = {
      title,
      body,
      createdAt: TS,
      seen: false,
      type: "admin-alert",
      sentBy: "admin"
    };
  });

  try {
    await db.ref().update(updates);
    refs.alertResult.textContent = `تم الإرسال إلى ${targets.length} ساكن`;
    refs.alertTitle.value = "";
    refs.alertBody.value = "";
    toast("تم إرسال التنبيه");
  } catch (error) {
    firebaseError(error);
  }
}

async function toggleBuildingAdmin(uid) {
  const resident = state.adminResidents[uid];
  if (!resident) return;
  const newRole = resident.role === "building_admin" ? "resident" : "building_admin";
  try {
    await db.ref(`residents/${uid}`).update({ role: newRole });
    await db.ref(`publicResidents/${uid}`).update({ role: newRole });
    toast(`تم ${newRole === "building_admin" ? "ترقية" : "إلغاء ترقية"} الساكن بنجاح`);
  } catch (err) {
    firebaseError(err);
  }
}

async function renderBuildingAdminPanel() {
  if (!state.resident || state.resident.role !== "building_admin") return;
  try {
    const snap = await db.ref("residents").orderByChild("scope").equalTo(state.resident.scope).once("value");
    if (!snap.exists()) return;
    const residents = Object.values(snap.val()).filter(item => item.uid !== state.resident.uid);
    
    if (!residents.length) {
      refs.buildingResidentsTable.innerHTML = `<div class="empty-state">لا يوجد سكان آخرين مسجلين في العمارة</div>`;
      return;
    }

    refs.buildingResidentsTable.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>الاسم</th>
            <th>شقة</th>
            <th>الموبايل</th>
            <th>الوظيفة</th>
            <th>الحالة</th>
          </tr>
        </thead>
        <tbody>
          ${residents.sort(sortByApartment).map(item => `
            <tr>
              <td>${escapeHtml(item.name)}</td>
              <td>${escapeHtml(item.apartment)}</td>
              <td>
                ${escapeHtml(item.phone)}
                ${item.phone && item.phone.startsWith('01') ? `<a href="https://wa.me/2${item.phone}" target="_blank" class="icon-btn" title="مراسلة واتساب" style="color: #25D366; font-size: 18px; width: 28px; height: 28px; display: inline-flex; vertical-align: middle;">💬</a>` : ''}
              </td>
              <td>${escapeHtml(item.job)}</td>
              <td><span class="badge ${item.status === "blocked" ? "blocked" : "approved"}">${statusLabel(item.status)}</span></td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn danger-icon" title="حذف الساكن" type="button" data-building-admin-action="delete" data-uid="${escapeHtml(item.uid)}">🗑️</button>
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  } catch (err) {
    console.error(err);
  }
}

async function sendBuildingAlert(event) {
  event.preventDefault();
  if (!state.resident || state.resident.role !== "building_admin") return;
  
  const title = refs.buildingAlertTitle.value.trim();
  const body = refs.buildingAlertBody.value.trim();
  if (!title || !body) return;

  try {
    const snap = await db.ref("residents").orderByChild("scope").equalTo(state.resident.scope).once("value");
    if (!snap.exists()) return toast("لا يوجد سكان", "error");
    
    const targets = Object.values(snap.val());
    const updates = {};
    targets.forEach(target => {
      const key = db.ref(`notifications/${target.uid}`).push().key;
      updates[`notifications/${target.uid}/${key}`] = {
        title,
        body,
        createdAt: TS,
        seen: false,
        type: "building-alert",
        sentBy: state.resident.uid
      };
    });

    await db.ref().update(updates);
    refs.buildingAlertTitle.value = "";
    refs.buildingAlertBody.value = "";
    toast("تم إرسال التنبيه للعمارة بنجاح");
  } catch (err) {
    firebaseError(err);
  }
}

function updateAlertTargetFields() {
  const type = refs.alertTargetType.value;
  show(refs.alertResidentLabel, type === "resident");
  show(refs.alertAreaLabel, type === "scope");
  show(refs.alertBuildingLabel, type === "scope");
}

function exportResidentsExcel() {
  const rows = filterAdminResidents();
  if (!rows.length) return toast("لا توجد بيانات للتصدير", "error");
  const headers = ["الاسم", "الرقم القومي", "الموبايل", "الوظيفة", "المنطقة", "رقم العمارة", "رقم الشقة", "الحالة", "البريد", "تاريخ التسجيل"];
  const bodyRows = rows.map((item) => [
    item.name,
    item.nationalId,
    item.phone,
    item.job,
    item.areaName || areaName(item.areaKey),
    item.building,
    item.apartment,
    statusLabel(item.status),
    item.email,
    formatDate(item.createdAt)
  ]);

  const table = `
    <table border="1">
      <thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead>
      <tbody>${bodyRows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
  `;
  const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"></head><body>${table}</body></html>`;
  downloadFile(html, `sokkan-${new Date().toISOString().slice(0, 10)}.xls`, "application/vnd.ms-excel;charset=utf-8");
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function refreshAdminChat() {
  try {
    const snapshot = await db.ref("chats").once("value");
    const scopes = snapshot.val() || {};
    const messages = [];
    Object.entries(scopes).forEach(([scope, value]) => {
      Object.entries(value.messages || {}).forEach(([id, message]) => {
        messages.push({ id, scope, ...message });
      });
    });
    state.adminChats = messages.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 120);
    renderAdminChat();
  } catch (error) {
    firebaseError(error);
  }
}

function renderAdminChat() {
  if (!state.adminChats.length) {
    refs.adminChatList.innerHTML = `<div class="empty-state">لا توجد رسائل شات</div>`;
    return;
  }

  refs.adminChatList.innerHTML = state.adminChats.map((message) => {
    const resident = state.adminResidents[message.uid] || {};
    return `
      <article class="stack-card">
        <h3>${escapeHtml(resident.areaName || message.scope)}، شقة ${escapeHtml(message.apartment || "-")}</h3>
        <p>${escapeHtml(message.text || "")}</p>
        <div class="stack-meta">
          <span>${formatDate(message.createdAt)}</span>
          <span>${escapeHtml(resident.name || "ساكن")}</span>
          <button class="danger-btn" type="button" data-chat-action="delete" data-scope="${escapeHtml(message.scope)}" data-id="${escapeHtml(message.id)}">حذف الرسالة</button>
        </div>
      </article>
    `;
  }).join("");
}

async function deleteChatMessage(scope, id) {
  if (!confirm("حذف رسالة الشات؟")) return;
  try {
    await db.ref(`chats/${scope}/messages/${id}`).remove();
    await refreshAdminChat();
    toast("تم حذف الرسالة");
  } catch (error) {
    firebaseError(error);
  }
}

// Admin Moderation for Private Chats and Abuse Reports
function resolveResidentName(uid) {
  const res = state.adminResidents[uid];
  if (!res) return "ساكن غير معروف";
  return `${res.name} (عمارة ${res.building} شقة ${res.apartment})`;
}

function renderAdminReports() {
  const list = state.adminReports || [];
  const pending = list.filter(r => r.status === "pending");
  
  if (!pending.length) {
    refs.adminReportsList.innerHTML = `<div class="empty-state">لا توجد بلاغات إساءة معلقة</div>`;
    return;
  }
  
  refs.adminReportsList.innerHTML = pending.map(rep => {
    const reporter = resolveResidentName(rep.reporterUid);
    const reported = resolveResidentName(rep.reportedUid);
    return `
      <article class="stack-card" style="border-right: 4px solid var(--danger);">
        <h3>بلاغ إساءة في الشات الخاص</h3>
        <p><strong>المُبلِغ:</strong> ${escapeHtml(reporter)}</p>
        <p><strong>المُبلَغ ضده:</strong> ${escapeHtml(reported)}</p>
        <div class="stack-meta">
          <span>التاريخ: ${formatDate(rep.createdAt)}</span>
          <div style="margin-right: auto; display: flex; gap: 8px; flex-wrap: wrap;">
            <button class="primary-btn mini-btn" data-report-action="view-chat" data-chat-id="${escapeHtml(rep.chatId)}" data-reporter-name="${escapeHtml(rep.reporterName)}" data-reported-name="${escapeHtml(rep.reportedName)}">عرض المحادثة</button>
            <button class="danger-btn mini-btn" data-report-action="block-user" data-reported-uid="${escapeHtml(rep.reportedUid)}" data-report-id="${escapeHtml(rep.id)}">حظر العضو</button>
            <button class="ghost-btn mini-btn" data-report-action="dismiss-report" data-report-id="${escapeHtml(rep.id)}">تجاهل البلاغ</button>
            <button class="danger-btn mini-btn" data-report-action="delete" data-report-id="${escapeHtml(rep.id)}">🗑️ حذف</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderAdminReportsBadge() {
  const list = state.adminReports || [];
  const pending = list.filter(r => r.status === "pending").length;
  const badge = refs.adminReportsBadge;
  if (badge) {
    if (pending > 0) {
      badge.textContent = pending;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  }
}

async function adminBlockReportedUser(reportedUid, reportId) {
  if (!confirm("هل أنت متأكد من حظر هذا العضو؟")) return;
  try {
    const updates = {};
    updates[`residents/${reportedUid}/status`] = "blocked";
    updates[`residents/${reportedUid}/updatedAt`] = TS;
    updates[`publicResidents/${reportedUid}/status`] = "blocked";
    updates[`publicResidents/${reportedUid}/updatedAt`] = TS;
    updates[`reports/${reportId}/status`] = "resolved_blocked";
    
    const notificationKey = db.ref(`notifications/${reportedUid}`).push().key;
    updates[`notifications/${reportedUid}/${notificationKey}`] = {
      title: "تم حظر العضوية",
      body: "تم إيقاف الوصول لحسابك مؤقتًا بسبب بلاغات الإساءة في الشات الخاص.",
      createdAt: TS,
      seen: false,
      type: "status"
    };
    
    await db.ref().update(updates);
    toast("تم حظر العضو وتحديث حالة البلاغ");
  } catch (error) {
    firebaseError(error);
  }
}

async function adminDismissReport(reportId) {
  if (!confirm("هل تريد تجاهل هذا البلاغ؟")) return;
  try {
    await db.ref(`reports/${reportId}`).update({ status: "dismissed", resolvedAt: TS });
    toast("تم تجاهل البلاغ");
  } catch (error) {
    firebaseError(error);
  }
}

function renderAdminPrivateChats() {
  const chats = state.adminPrivateChats || {};
  const hidden = state.adminHiddenChats || {};
  
  const entries = Object.entries(chats).filter(([chatId]) => !hidden[chatId]);
  
  if (!entries.length) {
    refs.adminPrivateChatsList.innerHTML = `<div class="empty-state">لا توجد محادثات خاصة نشطة</div>`;
    return;
  }
  
  refs.adminPrivateChatsList.innerHTML = entries.map(([chatId, data]) => {
    const uids = chatId.split("_");
    if (uids.length !== 2) return "";
    const name1 = resolveResidentName(uids[0]);
    const name2 = resolveResidentName(uids[1]);
    
    const msgs = objectToArray(data.messages || {}).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    const lastMsg = msgs[msgs.length - 1];
    const lastMsgText = lastMsg ? lastMsg.text : "لا توجد رسائل";
    const lastMsgTime = lastMsg ? lastMsg.createdAt : null;
    
    const resName1 = state.adminResidents[uids[0]]?.name || "ساكن 1";
    const resName2 = state.adminResidents[uids[1]]?.name || "ساكن 2";
    
    return `
      <article class="stack-card">
        <h3>شات خاص بين:</h3>
        <p>💬 <strong>${escapeHtml(name1)}</strong> ↔️ <strong>${escapeHtml(name2)}</strong></p>
        <p style="margin-top: 8px; font-style: italic; color: var(--muted);">${escapeHtml(lastMsgText)}</p>
        <div class="stack-meta">
          ${lastMsgTime ? `<span>آخر رسالة: ${formatDate(lastMsgTime)}</span>` : ""}
          <div style="margin-right: auto; display: flex; gap: 8px;">
            <button class="primary-btn mini-btn" data-admin-chat-action="view-chat" data-chat-id="${escapeHtml(chatId)}" data-name1="${escapeHtml(resName1)}" data-name2="${escapeHtml(resName2)}">عرض المحادثة</button>
            <button class="danger-btn mini-btn" data-admin-chat-action="hide-chat" data-chat-id="${escapeHtml(chatId)}">حذف من عندي</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

async function hideChatFromAdmin(chatId) {
  if (!confirm("هل تريد إخفاء هذه المحادثة من شاشتك كأدمن فقط؟ (ستبقى عند السكان)")) return;
  try {
    await db.ref(`adminHiddenChats/${chatId}`).set(true);
    toast("تم إخفاء المحادثة من شاشة الإدارة");
  } catch (error) {
    firebaseError(error);
  }
}

function openAdminViewChat(chatId, name1, name2) {
  refs.adminViewChatTitle.textContent = `محادثة خاصة: ${name1} ↔️ ${name2}`;
  
  if (state.adminViewChatListener) {
    state.adminViewChatListener.ref.off("value", state.adminViewChatListener.cb);
  }
  
  const query = db.ref(`privateChats/${chatId}/messages`).limitToLast(120);
  const cb = query.on("value", (snapshot) => {
    const msgs = objectToArray(snapshot.val()).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    if (!msgs.length) {
      refs.adminViewChatMessages.innerHTML = `<div class="empty-state">المحادثة فارغة</div>`;
    } else {
      refs.adminViewChatMessages.innerHTML = msgs.map(m => {
        const senderName = state.adminResidents[m.uid]?.name || `شقة ${m.apartment}`;
        return `
          <article class="chat-message" style="width: 100%; max-width: 100%; align-self: stretch;">
            <header>
              <strong>${escapeHtml(senderName)} (شقة ${escapeHtml(m.apartment || "-")})</strong>
              <span>${formatDate(m.createdAt)}</span>
            </header>
            <p class="chat-text">${escapeHtml(m.text || "")}</p>
          </article>
        `;
      }).join("");
      refs.adminViewChatMessages.scrollTop = refs.adminViewChatMessages.scrollHeight;
    }
  });
  
  state.adminViewChatListener = { ref: query, cb };
  refs.adminViewChatDialog.showModal();
}

window.openAdminViewChat = openAdminViewChat;
window.adminBlockReportedUser = adminBlockReportedUser;
window.adminDismissReport = adminDismissReport;
window.hideChatFromAdmin = hideChatFromAdmin;

function switchTab(buttonClass, panelSelector, targetId) {
  document.querySelectorAll(buttonClass).forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === targetId);
  });
  
  // Bidirectional sync with mobile bottom navigation items
  document.querySelectorAll(".bottom-nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === targetId);
  });
  
  document.querySelectorAll(panelSelector).forEach((panel) => {
    show(panel, panel.id === targetId);
  });

  // Handle building admin card visibility in morePanel and homeDashboardPanel
  if (state.resident) {
    const showBuildingAdminCard = state.resident.role === "building_admin";
    if (refs.moreMenuBuildingAdminCard) show(refs.moreMenuBuildingAdminCard, showBuildingAdminCard);
    const homeBuildingAdminCard = $("homeBuildingAdminCard");
    if (homeBuildingAdminCard) show(homeBuildingAdminCard, showBuildingAdminCard);
  }
  
  // Clear badges when opening their respective tabs
  if (state.resident) {
    if (targetId === "duesPanel") {
      localStorage.setItem(`lastViewedDuesTime_${state.resident.uid}`, Date.now());
      updateBadges();
    } else if (targetId === "maintenancePanel") {
      localStorage.setItem(`lastViewedMaintenanceTime_${state.resident.uid}`, Date.now());
      updateBadges();
    }
  }
  
  // Clean up private chat listener if switching away from privateChatsPanel
  if (targetId !== "privateChatsPanel" && state.privateChatListener) {
    state.privateChatListener.ref.off("value", state.privateChatListener.cb);
    state.privateChatListener = null;
    state.currentPrivateChatUid = null;
    const layout = document.querySelector(".private-chats-layout");
    if (layout) layout.classList.remove("chat-open");
  }
}

function wireEvents() {
  refs.nationalIdAuthForm.addEventListener("submit", handleNationalIdLogin);
  refs.forcePasswordChangeForm.addEventListener("submit", handleForcePasswordChange);
  refs.goToRegisterBtn.addEventListener("click", () => {
    state.showRegistration = true;
    renderShell();
  });
  refs.backToLoginBtn.addEventListener("click", () => {
    state.showRegistration = false;
    renderShell();
  });
  refs.adminSignOutBtn.addEventListener("click", signOut);
  if (refs.residentSignOutBtn) refs.residentSignOutBtn.addEventListener("click", signOut);
  if (refs.devCredit) {
    refs.devCredit.addEventListener("dblclick", () => {
      if (state.view === "admin") {
        state.view = "resident";
        renderShell();
      } else {
        if (!getResidentSession()) {
          state.view = "admin";
          renderShell();
        } else {
          toast("يجب تسجيل الخروج من حساب الساكن أولاً لدخول الإدارة", "error");
        }
      }
    });
  }

  refs.registrationForm.addEventListener("submit", handleRegistration);
  refs.chatForm.addEventListener("submit", sendChatMessage);
  refs.activeChatForm.addEventListener("submit", sendPrivateChatMessage);

  // Delete private chat message (soft-delete for sender only)
  const activeChatMsgsEl = $("activeChatMessages");
  if (activeChatMsgsEl) {
    activeChatMsgsEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action='delete-private-msg']");
      if (btn) deletePrivateChatMessage(btn.dataset.chat, btn.dataset.id);
    });
  }

  document.addEventListener("click", (event) => {
    const reportBtn = event.target.closest("#reportAbuseBtn");
    if (reportBtn) {
      reportPrivateChatAbuse();
      return;
    }
    
    const backBtn = event.target.closest("#backToConversationsBtn");
    if (backBtn) {
      const layout = document.querySelector(".private-chats-layout");
      if (layout) layout.classList.remove("chat-open");
      if (state.privateChatListener) {
        state.privateChatListener.ref.off("value", state.privateChatListener.cb);
        state.privateChatListener = null;
      }
      state.currentPrivateChatUid = null;
      renderConversationsList();
      return;
    }

    const dialogChatBtn = event.target.closest("#dialogChatBtn");
    if (dialogChatBtn) {
      const uid = dialogChatBtn.dataset.uid;
      const name = dialogChatBtn.dataset.name;
      refs.neighborDetailDialog.close();
      openPrivateChat(uid, name);
      return;
    }
    
    const dialogReqPhoneBtn = event.target.closest("#dialogRequestPhoneBtn");
    if (dialogReqPhoneBtn) {
      const uid = dialogReqPhoneBtn.dataset.uid;
      refs.neighborDetailDialog.close();
      openPhoneRequest(uid);
      return;
    }
    
    const closeDetailBtn = event.target.closest("#closeDetailDialogBtn");
    if (closeDetailBtn) {
      refs.neighborDetailDialog.close();
      return;
    }

    const consoleBtn = event.target.closest("[data-admin-console-action]");
    if (consoleBtn) {
      const uid = consoleBtn.dataset.uid;
      const action = consoleBtn.dataset.adminConsoleAction;
      refs.neighborDetailDialog.close();
      
      if (action === "edit") openResidentEditor(state.adminResidents[uid], "admin-edit");
      if (action === "notify") focusAlertForResident(uid);
      if (action === "force_password") openForcePasswordReset(uid);
      if (action === "block") toggleBlockResident(uid);
      if (action === "reset") resetResidentRegistration(uid);
      if (action === "delete") deleteResident(uid);
      if (action === "toggle_role") toggleBuildingAdmin(uid);
      return;
    }
  });

  if (refs.closeAdminViewChatBtn) {
    refs.closeAdminViewChatBtn.addEventListener("click", () => {
      if (state.adminViewChatListener) {
        state.adminViewChatListener.ref.off("value", state.adminViewChatListener.cb);
        state.adminViewChatListener = null;
      }
      refs.adminViewChatDialog.close();
    });
  }
  refs.adminAuthForm.addEventListener("submit", handleAdminLogin);
  refs.phoneRequestForm.addEventListener("submit", submitPhoneRequest);
  refs.cancelPhoneRequestBtn.addEventListener("click", () => refs.phoneRequestDialog.close());
  
  refs.notificationDoneBtn.addEventListener("click", () => {
    if (state.currentPopupNotificationId) markNotificationSeen(state.currentPopupNotificationId);
    refs.notificationModal.close();
  });
  refs.notificationIgnoreBtn.addEventListener("click", () => {
    if (state.currentPopupNotificationId) state.ignoredModals.add(state.currentPopupNotificationId);
    refs.notificationModal.close();
  });

  refs.editMyDataBtn.addEventListener("click", () => openResidentEditor(state.resident, "self"));
  refs.residentEditorForm.addEventListener("submit", handleEditorSave);
  refs.cancelEditorBtn.addEventListener("click", () => refs.residentEditorDialog.close());
  refs.neighborSearch.addEventListener("input", renderNeighbors);
  refs.adminSearch.addEventListener("input", renderAdminResidents);
  refs.adminAreaFilter.addEventListener("change", renderAdminResidents);
  refs.addResidentBtn.addEventListener("click", () => openResidentEditor(null, "admin-add"));
  if (refs.buildingAddResidentBtn) {
    refs.buildingAddResidentBtn.addEventListener("click", () => openResidentEditor(null, "building-admin-add"));
  }
  refs.exportExcelBtn.addEventListener("click", exportResidentsExcel);
  if (refs.viewDeletedResidentsBtn) {
    refs.viewDeletedResidentsBtn.addEventListener("click", openDeletedResidentsDialog);
  }
  if (refs.closeDeletedResidentsDialogBtn) {
    refs.closeDeletedResidentsDialogBtn.addEventListener("click", () => refs.deletedResidentsDialog.close());
  }
  if (refs.deletedResidentsList) {
    refs.deletedResidentsList.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-restore-uid]");
      if (btn) {
        const uid = btn.dataset.restoreUid;
        restoreResident(uid);
      }
    });
  }
  refs.adminAlertForm.addEventListener("submit", sendAdminAlert);
  refs.alertTargetType.addEventListener("change", updateAlertTargetFields);
  refs.refreshAdminChatBtn.addEventListener("click", refreshAdminChat);

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => switchTab(".nav-item", "#residentDashboard .tab-panel", button.dataset.tab));
  });
  document.querySelectorAll(".admin-tab-btn").forEach((button) => {
    button.addEventListener("click", () => {
      switchTab(".admin-tab-btn", "#adminDashboard .tab-panel", button.dataset.tab);
      if (button.dataset.tab === "adminChatPanel") refreshAdminChat();
    });
  });

  refs.neighborsBuildingGrid.addEventListener("click", (event) => {
    const aptBox = event.target.closest(".apt-box.occupied");
    if (aptBox) {
      showNeighborDetail(aptBox.dataset.uid);
    }
  });

  refs.conversationsList.addEventListener("click", (event) => {
    const item = event.target.closest(".conversation-item");
    if (item) {
      openPrivateChat(item.dataset.uid, item.dataset.name);
    }
  });

  refs.residentRequestsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-request-peer-action]");
    if (!button) return;
    const action = button.dataset.requestPeerAction;
    const requestId = button.dataset.requestId;
    const requesterUid = button.dataset.requesterUid;
    respondToPeerPhoneRequest(requestId, requesterUid, action);
  });

  refs.notificationsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action='seen-notification']");
    if (button) markNotificationSeen(button.dataset.id);
  });

  refs.adminResidentsTable.addEventListener("click", (event) => {
    const header = event.target.closest(".admin-building-header");
    if (header) {
      const card = header.closest(".admin-building-card");
      if (card) {
        card.classList.toggle("collapsed");
      }
      return;
    }
    const aptBox = event.target.closest(".apt-box.occupied");
    if (aptBox) {
      showAdminResidentConsole(aptBox.dataset.uid);
    }
  });

  refs.adminReportsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-report-action]");
    if (!button) return;
    const action = button.dataset.reportAction;
    const reportId = button.dataset.reportId;
    if (action === "view-chat") {
      openAdminViewChat(button.dataset.chatId, button.dataset.reporterName, button.dataset.reportedName);
    } else if (action === "block-user") {
      adminBlockReportedUser(button.dataset.reportedUid, reportId);
    } else if (action === "dismiss-report") {
      adminDismissReport(reportId);
    } else if (action === "delete") {
      deleteAbuseReport(reportId);
    }
  });

  refs.adminPrivateChatsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-admin-chat-action]");
    if (!button) return;
    const action = button.dataset.adminChatAction;
    const chatId = button.dataset.chatId;
    if (action === "view-chat") {
      openAdminViewChat(chatId, button.dataset.name1, button.dataset.name2);
    } else if (action === "hide-chat") {
      hideChatFromAdmin(chatId);
    }
  });

  refs.adminResetPasswordForm.addEventListener("submit", handleAdminResetPassword);
  refs.cancelResetPasswordBtn.addEventListener("click", () => {
    refs.adminResetPasswordDialog.close();
  });

  refs.adminPhoneRequestsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-request-action]");
    if (!button) return;
    if (button.dataset.requestAction === "approve") approvePhoneRequest(button.dataset.id);
    if (button.dataset.requestAction === "reject") rejectPhoneRequest(button.dataset.id);
    if (button.dataset.requestAction === "delete") deletePhoneRequest(button.dataset.id);
  });

  refs.adminChatList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-chat-action='delete']");
    if (button) deleteChatMessage(button.dataset.scope, button.dataset.id);
  });

  [
    "nationalId",
    "building",
    "apartment",
    "editorNationalId",
    "editorBuilding",
    "editorApartment",
    "editorPassword",
    "alertBuilding"
  ].forEach((id) => {
    $(id).addEventListener("input", (event) => {
      event.target.value = digitsOnly(event.target.value);
    });
  });

  ["phone", "editorPhone"].forEach((id) => {
    $(id).addEventListener("input", (event) => {
      event.target.value = String(event.target.value || "").replace(/[^0-9+]/g, "");
    });
  });

  refs.buildingAlertForm.addEventListener("submit", sendBuildingAlert);

  refs.buildingResidentsTable.addEventListener("click", (event) => {
    const button = event.target.closest("[data-building-admin-action]");
    if (!button) return;
    const uid = button.dataset.uid;
    const action = button.dataset.buildingAdminAction;
    if (action === "delete") deleteResident(uid);
  });

  // --- New features event listeners ---
  
  // Dues
  if (refs.adminLoadDuesBtn) refs.adminLoadDuesBtn.addEventListener("click", loadAdminDues);
  
  // Maintenance / Complaints
  if (refs.addComplaintBtn) refs.addComplaintBtn.addEventListener("click", () => refs.createMaintenanceDialog.showModal());
  if (refs.cancelComplaintBtn) refs.cancelComplaintBtn.addEventListener("click", () => refs.createMaintenanceDialog.close());
  if (refs.createMaintenanceForm) refs.createMaintenanceForm.addEventListener("submit", handleComplaintSubmit);
  if (refs.adminMaintenanceStatusFilter) refs.adminMaintenanceStatusFilter.addEventListener("change", renderAdminMaintenance);
  if (refs.adminComplaintNotesForm) refs.adminComplaintNotesForm.addEventListener("submit", handleComplaintNotesSave);
  if (refs.cancelComplaintNotesBtn) refs.cancelComplaintNotesBtn.addEventListener("click", () => refs.adminComplaintNotesDialog.close());
  
  if (refs.adminMaintenanceList) {
    refs.adminMaintenanceList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const id = button.dataset.id;
      const action = button.dataset.action;
      if (action === "edit-notes") {
        openAdminComplaintEditor(id, button.dataset.status, button.dataset.notes);
      } else if (action === "delete-complaint") {
        deleteComplaintAdmin(id);
      }
    });
  }

  // Marketplace
  if (refs.addMarketplaceAdBtn) {
    refs.addMarketplaceAdBtn.addEventListener("click", () => {
      if (state.resident) {
        refs.adPhone.value = state.resident.phone;
      }
      refs.createMarketplaceAdDialog.showModal();
    });
  }
  if (refs.cancelAdBtn) refs.cancelAdBtn.addEventListener("click", () => refs.createMarketplaceAdDialog.close());
  if (refs.createMarketplaceAdForm) refs.createMarketplaceAdForm.addEventListener("submit", handleMarketplaceAdSubmit);

  if (refs.marketplaceList) {
    refs.marketplaceList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action='delete-ad']");
      if (button) deleteMarketplaceAd(button.dataset.id);
    });
  }

  // Admin marketplace: approve / reject / delete
  if (refs.adminMarketplacePendingList) {
    refs.adminMarketplacePendingList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const id = button.dataset.id;
      if (button.dataset.action === "approve-ad") approveMarketplaceAd(id);
      if (button.dataset.action === "reject-ad") rejectMarketplaceAd(id);
    });
  }
  if (refs.adminMarketplaceList) {
    refs.adminMarketplaceList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action='delete-ad-admin']");
      if (button) deleteMarketplaceAd(button.dataset.id);
    });
  }

  // Save marketplace limits
  if (refs.saveMarketplaceLimitsBtn) {
    refs.saveMarketplaceLimitsBtn.addEventListener("click", saveMarketplaceLimits);
  }

  // Polls
  if (refs.adminCreatePollBtn) refs.adminCreatePollBtn.addEventListener("click", () => refs.createPollDialog.showModal());
  if (refs.cancelCreatePollBtn) refs.cancelCreatePollBtn.addEventListener("click", () => refs.createPollDialog.close());
  if (refs.createPollForm) refs.createPollForm.addEventListener("submit", handleCreatePollSubmit);
  
  if (refs.pollsList) {
    refs.pollsList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action='vote']");
      if (button) votePoll(button.dataset.pollId, button.dataset.option);
    });
  }
  if (refs.adminPollsList) {
    refs.adminPollsList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const id = button.dataset.id;
      if (button.dataset.action === "close-poll") closePollAdmin(id);
      if (button.dataset.action === "delete-poll") deletePollAdmin(id);
    });
  }

  // Mobile bottom-nav and more-menu
  if (refs.bottomNav) {
    document.querySelectorAll(".bottom-nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(".nav-item", "#residentDashboard .tab-panel", btn.dataset.tab);
        switchMobileActiveTab(btn.dataset.tab);
      });
    });
  }
  
  document.querySelectorAll(".more-menu-card").forEach(card => {
    card.addEventListener("click", () => handleMoreMenuAction(card.dataset.action));
  });
  
  if (refs.closeEmergencyBtn) refs.closeEmergencyBtn.addEventListener("click", () => refs.emergencyContactsDialog.close());
}

/* ==========================================================================
   NEW PLATFORM FEATURES LOGIC: DUES, MAINTENANCE, MARKETPLACE, POLLS, MORE
   ========================================================================= */

// --- 1. DUES & EXPENSES (الاشتراكات) ---
const monthNamesAr = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
];

function renderDues() {
  if (!state.resident) return;
  const dues = state.duesRecord || {};
  let paidCount = 0;
  
  for (let m = 1; m <= 12; m++) {
    if (dues[m] === true) paidCount++;
  }
  
  const percent = Math.round((paidCount / 12) * 100);
  if (refs.duesProgressPercent) refs.duesProgressPercent.textContent = `${percent}%`;
  if (refs.duesProgressBarFill) refs.duesProgressBarFill.style.width = `${percent}%`;
  
  if (refs.duesMonthsContainer) {
    refs.duesMonthsContainer.innerHTML = monthNamesAr.map((name, index) => {
      const monthNum = index + 1;
      const isPaid = dues[monthNum] === true;
      return `
        <div class="dues-month-badge ${isPaid ? 'paid' : 'unpaid'}">
          <span style="font-size: 16px;">${isPaid ? '✅' : '❌'}</span>
          <strong>${name}</strong>
          <small>${isPaid ? 'مدفوع' : 'غير مدفوع'}</small>
        </div>
      `;
    }).join("");
  }

  document.querySelectorAll(".current-year-placeholder").forEach(el => {
    el.textContent = state.duesCurrentYear;
  });
}

async function loadAdminDues() {
  const areaKey = refs.adminDuesAreaFilter.value;
  const building = digitsOnly(refs.adminDuesBuildingFilter.value);
  const year = refs.adminDuesYearFilter.value;
  
  if (!building) {
    return toast("يرجى إدخال رقم العمارة", "error");
  }
  
  const scope = makeScope(areaKey, building);
  state.activeAdminDuesScope = scope;
  state.activeAdminDuesYear = year;
  
  refs.adminDuesContainer.innerHTML = `<div class="empty-state">جاري تحميل البيانات...</div>`;
  
  try {
    const duesSnap = await db.ref(`dues/${scope}/${year}`).once("value");
    state.adminDuesRecord = duesSnap.val() || {};
    renderAdminDuesTable();
  } catch (err) {
    firebaseError(err);
  }
}

function renderAdminDuesTable() {
  const scope = state.activeAdminDuesScope;
  const year = state.activeAdminDuesYear;
  if (!scope || !year) return;
  
  const residents = Object.values(state.adminResidents)
    .filter(item => item.scope === scope && item.status !== "blocked")
    .sort(sortByApartment);
    
  if (!residents.length) {
    refs.adminDuesContainer.innerHTML = `<div class="empty-state">لا يوجد سكان مسجلين في هذا النطاق (${areaName(scope.split('-')[0])} - عمارة ${scope.split('-')[1]})</div>`;
    return;
  }
  
  let html = `
    <table>
      <thead>
        <tr>
          <th>شقة</th>
          <th>الاسم</th>
          ${monthNamesAr.map(m => `<th>${m}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
  `;
  
  residents.forEach(res => {
    const resDues = state.adminDuesRecord[res.apartment] || {};
    html += `
      <tr>
        <td data-label="شقة">${escapeHtml(res.apartment)}</td>
        <td data-label="الاسم">${escapeHtml(res.name)}</td>
        ${monthNamesAr.map((name, index) => {
          const monthNum = index + 1;
          const isPaid = resDues[monthNum] === true;
          return `
            <td>
              <div class="dues-checkbox-container">
                <input type="checkbox" class="dues-checkbox" 
                       data-apartment="${res.apartment}" 
                       data-month="${monthNum}" 
                       ${isPaid ? 'checked' : ''} />
              </div>
            </td>
          `;
        }).join("")}
      </tr>
    `;
  });
  
  html += `
      </tbody>
    </table>
  `;
  
  refs.adminDuesContainer.innerHTML = html;
  
  refs.adminDuesContainer.querySelectorAll(".dues-checkbox").forEach(chk => {
    chk.addEventListener("change", async (e) => {
      const apartment = e.target.dataset.apartment;
      const month = e.target.dataset.month;
      const isChecked = e.target.checked;
      
      try {
        await db.ref(`dues/${scope}/${year}/${apartment}/${month}`).set(isChecked);
        await db.ref(`dues/${scope}/${year}/${apartment}/updatedAt`).set(TS);
        if (!state.adminDuesRecord[apartment]) state.adminDuesRecord[apartment] = {};
        state.adminDuesRecord[apartment][month] = isChecked;
        state.adminDuesRecord[apartment].updatedAt = Date.now();
        toast(`تم تحديث اشتراك شهر ${monthNamesAr[month - 1]} لشقة ${apartment}`);
      } catch (err) {
        e.target.checked = !isChecked;
        firebaseError(err);
      }
    });
  });
}

// --- 2. MAINTENANCE / COMPLAINTS (الصيانة والشكاوى) ---
const catLabels = {
  elevator: "المصعد",
  cleaning: "النظافة العامة",
  electricity: "الكهرباء والإنارة",
  plumbing: "السباكة والمياه",
  security: "الأمن والبوابة",
  other: "أخرى"
};

function categoryLabel(cat) {
  return catLabels[cat] || cat || "أخرى";
}

function renderComplaints() {
  if (!refs.maintenanceList) return;
  const list = state.maintenanceRequests || [];
  if (!list.length) {
    refs.maintenanceList.innerHTML = `<div class="empty-state">لا توجد شكاوى أو بلاغات صيانة حالياً</div>`;
    return;
  }
  
  refs.maintenanceList.innerHTML = list.map(req => `
    <article class="stack-card maintenance-card ${escapeHtml(req.status)}">
      <div class="maintenance-card-title-row">
        <h3>${escapeHtml(req.title)}</h3>
      </div>
      <p>${escapeHtml(req.description)}</p>
      ${req.adminNotes ? `
        <div class="maintenance-notes">
          <strong>💬 رد الإدارة:</strong> ${escapeHtml(req.adminNotes)}
        </div>
      ` : ""}
      <div class="stack-meta">
        <span class="badge ${requestStatusClass(req.status)}">${statusLabel(req.status)}</span>
        <span>بواسطة: شقة ${escapeHtml(req.requesterApartment)} (${escapeHtml(req.requesterName)})</span>
        <span>${formatDate(req.createdAt)}</span>
      </div>
    </article>
  `).join("");
}

async function handleComplaintSubmit(event) {
  event.preventDefault();
  if (!state.resident) return;
  const title = refs.complaintTitle.value.trim();
  const description = refs.complaintDesc.value.trim();
  
  if (!title || !description) return;
  
  try {
    const compRef = db.ref("maintenanceRequests").push();
    const newComplaint = {
      id: compRef.key,
      title,
      description,
      scope: state.resident.scope,
      requesterUid: state.resident.uid,
      requesterName: state.resident.name,
      requesterApartment: state.resident.apartment,
      status: "pending",
      adminNotes: "",
      createdAt: TS,
      updatedAt: TS
    };
    
    await compRef.set(newComplaint);
    refs.createMaintenanceDialog.close();
    refs.createMaintenanceForm.reset();
    toast("تم إرسال بلاغ الصيانة بنجاح وسيتم مراجعته");
  } catch (err) {
    firebaseError(err);
  }
}

function renderAdminMaintenance() {
  if (!refs.adminMaintenanceList) return;
  const filter = refs.adminMaintenanceStatusFilter.value;
  const list = (state.adminMaintenanceRequests || []).filter(req => filter === "all" || req.status === filter);
  
  if (!list.length) {
    refs.adminMaintenanceList.innerHTML = `<div class="empty-state">لا توجد بلاغات مطابقة للفحص</div>`;
    return;
  }
  
  refs.adminMaintenanceList.innerHTML = list.map(req => {
    const buildingInfo = req.scope ? `${areaName(req.scope.split('-')[0])} عمارة ${req.scope.split('-')[1]}` : "-";
    return `
      <article class="stack-card maintenance-card ${escapeHtml(req.status)}">
        <div class="maintenance-card-title-row">
          <h3>${escapeHtml(req.title)}</h3>
        </div>
        <p><strong>النطاق:</strong> ${escapeHtml(buildingInfo)} (شقة ${escapeHtml(req.requesterApartment)})</p>
        <p style="margin-top: 8px;">${escapeHtml(req.description)}</p>
        ${req.adminNotes ? `
          <div class="maintenance-notes">
            <strong>💬 رد وملاحظات الأدمن:</strong> ${escapeHtml(req.adminNotes)}
          </div>
        ` : ""}
        <div class="stack-meta">
          <span class="badge ${requestStatusClass(req.status)}">${statusLabel(req.status)}</span>
          <span>المُبلغ: ${escapeHtml(req.requesterName)}</span>
          <span>${formatDate(req.createdAt)}</span>
          <div style="margin-right: auto; display: flex; gap: 8px;">
            <button class="primary-btn mini-btn" data-action="edit-notes" data-id="${escapeHtml(req.id)}" data-status="${escapeHtml(req.status)}" data-notes="${escapeHtml(req.adminNotes || '')}">تحديث الحالة</button>
            <button class="danger-btn mini-btn" data-action="delete-complaint" data-id="${escapeHtml(req.id)}">🗑️ حذف</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function openAdminComplaintEditor(id, status, notes) {
  refs.complaintEditorId.value = id;
  refs.complaintStatusSelect.value = status;
  refs.complaintAdminNotes.value = notes;
  refs.adminComplaintNotesDialog.showModal();
}

async function handleComplaintNotesSave(event) {
  event.preventDefault();
  const id = refs.complaintEditorId.value;
  const status = refs.complaintStatusSelect.value;
  const notes = refs.complaintAdminNotes.value.trim();
  
  if (!id || !status) return;
  
  try {
    await db.ref(`maintenanceRequests/${id}`).update({
      status,
      adminNotes: notes,
      updatedAt: TS
    });
    
    const req = (state.adminMaintenanceRequests || []).find(c => c.id === id);
    if (req && req.requesterUid) {
      const notifKey = db.ref(`notifications/${req.requesterUid}`).push().key;
      await db.ref(`notifications/${req.requesterUid}/${notifKey}`).set({
        title: "تحديث على بلاغ الصيانة الخاص بك",
        body: `تم تغيير حالة بلاغك (${req.title}) إلى [${statusLabel(status)}]. ملاحظات الإدارة: ${notes}`,
        createdAt: TS,
        seen: false,
        type: "status"
      });
    }
    
    refs.adminComplaintNotesDialog.close();
    toast("تم تحديث حالة البلاغ وإشعار الساكن بنجاح");
  } catch (err) {
    firebaseError(err);
  }
}

async function deleteComplaintAdmin(id) {
  if (!confirm("هل تريد حذف هذا البلاغ نهائياً من قاعدة البيانات؟")) return;
  try {
    await db.ref(`maintenanceRequests/${id}`).remove();
    toast("تم حذف بلاغ الشكوى بنجاح");
  } catch (err) {
    firebaseError(err);
  }
}

// --- 3. MARKETPLACE & SERVICES (سوق الجيران) ---
function renderMarketplace() {
  if (!refs.marketplaceList) return;
  const allAds = state.marketplaceAds || [];
  const myUid = state.resident ? state.resident.uid : null;

  // Show: approved ads from all buildings + own pending ads (so owner can see and delete)
  const list = allAds.filter(ad => ad.status === "approved" || (ad.status === "pending" && ad.ownerUid === myUid));

  if (!list.length) {
    refs.marketplaceList.innerHTML = `<div class="empty-state">لا توجد إعلانات معروضة حالياً</div>`;
    return;
  }

  refs.marketplaceList.innerHTML = list.map(ad => {
    const isMine = myUid && ad.ownerUid === myUid;
    const isPending = ad.status === "pending";
    const dateFormatted = formatDate(ad.createdAt);

    return `
      <div class="market-card${isPending ? " my-pending" : ""}">
        ${isPending ? `<span class="ad-status-badge pending" style="margin-bottom:6px;">⏳ في انتظار الموافقة</span>` : ""}
        <h3>${escapeHtml(ad.title)}</h3>
        <p>${escapeHtml(ad.description)}</p>
        <div class="market-card-meta">
          <span>شقة ${escapeHtml(ad.ownerApartment)} (${escapeHtml(ad.ownerName)})</span>
          <span>${escapeHtml(dateFormatted)}</span>
        </div>
        <div class="market-card-actions">
          ${isMine
            ? `<button class="danger-btn mini-btn wide-btn" data-action="delete-ad" data-id="${escapeHtml(ad.id)}">🗑️ حذف إعلاني</button>`
            : `
              <button class="primary-btn mini-btn" onclick="openPrivateChat('${escapeHtml(ad.ownerUid)}', '${escapeHtml(ad.ownerName)}')">💬 شات جيران</button>
              ${ad.contactPhone ? `<a href="tel:${escapeHtml(ad.contactPhone)}" class="ghost-btn mini-btn" style="text-decoration:none;">📞 اتصال</a>` : ''}
              ${ad.contactPhone && ad.contactPhone.startsWith('01') ? `<a href="https://wa.me/2${escapeHtml(ad.contactPhone)}" target="_blank" class="ghost-btn mini-btn" style="background:#25D366; color:#fff; border-color:#25D366; text-decoration:none;">💬 واتساب</a>` : ''}
            `
          }
        </div>
      </div>
    `;
  }).join("");
}

function adTypeLabel(type) {
  const types = {
    sell: "بيع",
    rent: "إيجار",
    service: "خدمة مهنية",
    free: "مجاني / هدية",
    wanted: "مطلوب"
  };
  return types[type] || type;
}

async function handleMarketplaceAdSubmit(event) {
  event.preventDefault();
  if (!state.resident) return;
  const title = refs.adTitle.value.trim();
  const description = refs.adDesc.value.trim();
  const phone = refs.adPhone.value.trim();

  if (!title || !description || !phone) return;

  // ── Check daily/weekly/monthly limits ──
  const settings = state.marketplaceSettings || { dailyLimit: 2, weeklyLimit: 5, monthlyLimit: 15 };
  const myUid = state.resident.uid;
  const now = Date.now();
  const dayMs = 86400000;
  const weekMs = 7 * dayMs;
  const monthMs = 30 * dayMs;

  // Fetch all my marketplace ads (pending + approved) to count
  let myAdsSnap;
  try {
    myAdsSnap = await db.ref("marketplace").orderByChild("ownerUid").equalTo(myUid).once("value");
  } catch (e) {
    myAdsSnap = null;
  }
  const myAds = myAdsSnap ? objectToArray(myAdsSnap.val()).filter(a => a.status !== "rejected") : [];
  const countDay = myAds.filter(a => (now - (a.createdAt || 0)) < dayMs).length;
  const countWeek = myAds.filter(a => (now - (a.createdAt || 0)) < weekMs).length;
  const countMonth = myAds.filter(a => (now - (a.createdAt || 0)) < monthMs).length;

  if (settings.dailyLimit > 0 && countDay >= settings.dailyLimit) {
    return toast(`لقد وصلت للحد اليومي (${settings.dailyLimit} إعلانات). حاول غداً.`, "error");
  }
  if (settings.weeklyLimit > 0 && countWeek >= settings.weeklyLimit) {
    return toast(`لقد وصلت للحد الأسبوعي (${settings.weeklyLimit} إعلانات).`, "error");
  }
  if (settings.monthlyLimit > 0 && countMonth >= settings.monthlyLimit) {
    return toast(`لقد وصلت للحد الشهري (${settings.monthlyLimit} إعلانات).`, "error");
  }

  try {
    const adRef = db.ref("marketplace").push();
    const newAd = {
      id: adRef.key,
      title,
      description,
      contactPhone: phone,
      ownerUid: myUid,
      ownerName: state.resident.name,
      ownerApartment: state.resident.apartment,
      ownerScope: state.resident.scope,
      status: "pending",
      createdAt: TS
    };

    await adRef.set(newAd);
    refs.createMarketplaceAdDialog.close();
    refs.createMarketplaceAdForm.reset();
    toast("✅ تم إرسال إعلانك للمراجعة وسيُنشر بعد موافقة الإدارة");
  } catch (err) {
    firebaseError(err);
  }
}

async function deleteMarketplaceAd(id) {
  if (!confirm("هل تريد حذف إعلانك نهائياً؟")) return;
  try {
    await db.ref(`marketplace/${id}`).remove();
    toast("تم إزالة الإعلان بنجاح");
  } catch (err) {
    firebaseError(err);
  }
}

async function approveMarketplaceAd(id) {
  try {
    await db.ref(`marketplace/${id}`).update({ status: "approved", approvedAt: TS });
    toast("✅ تم اعتماد الإعلان ونشره للجميع");
  } catch (err) {
    firebaseError(err);
  }
}

async function rejectMarketplaceAd(id) {
  if (!confirm("هل تريد رفض هذا الإعلان وحذفه؟")) return;
  try {
    await db.ref(`marketplace/${id}`).remove();
    toast("تم رفض الإعلان وحذفه");
  } catch (err) {
    firebaseError(err);
  }
}

async function saveMarketplaceLimits() {
  const daily = parseInt(refs.marketplaceDailyLimit.value) || 0;
  const weekly = parseInt(refs.marketplaceWeeklyLimit.value) || 0;
  const monthly = parseInt(refs.marketplaceMonthlyLimit.value) || 0;
  try {
    await db.ref("settings/marketplace").set({ dailyLimit: daily, weeklyLimit: weekly, monthlyLimit: monthly });
    toast("✅ تم حفظ إعدادات الحدود بنجاح");
  } catch (err) {
    firebaseError(err);
  }
}

function renderAdminMarketplace() {
  // Update pending count badge
  const pending = state.adminMarketplacePending || [];
  const approved = state.adminMarketplaceAds || [];
  if (refs.pendingAdsCount) refs.pendingAdsCount.textContent = pending.length;

  // Render pending ads
  if (refs.adminMarketplacePendingList) {
    if (!pending.length) {
      refs.adminMarketplacePendingList.innerHTML = `<div class="empty-state">لا توجد إعلانات معلقة حالياً 🎉</div>`;
    } else {
      refs.adminMarketplacePendingList.innerHTML = pending.map(ad => `
        <article class="stack-card" style="border-right: 3px solid #f59e0b;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <h3 style="margin:0;">${escapeHtml(ad.title)}</h3>
            <span class="ad-status-badge pending">⏳ معلق</span>
          </div>
          <p style="margin-top:8px; color: var(--muted);">${escapeHtml(ad.description)}</p>
          <div class="stack-meta" style="margin-top:12px;">
            <span>الناشر: <strong>${escapeHtml(ad.ownerName)}</strong> (شقة ${escapeHtml(ad.ownerApartment)})</span>
            <span>النطاق: ${escapeHtml(ad.ownerScope)}</span>
            <span>الهاتف: ${escapeHtml(ad.contactPhone || "—")}</span>
            <span>${formatDate(ad.createdAt)}</span>
          </div>
          <div style="display:flex; gap:8px; margin-top:14px; flex-wrap:wrap;">
            <button class="ad-action-approve" data-action="approve-ad" data-id="${escapeHtml(ad.id)}">✅ موافقة ونشر</button>
            <button class="ad-action-reject" data-action="reject-ad" data-id="${escapeHtml(ad.id)}">❌ رفض وحذف</button>
          </div>
        </article>
      `).join("");
    }
  }

  // Render approved ads
  if (!refs.adminMarketplaceList) return;
  if (!approved.length) {
    refs.adminMarketplaceList.innerHTML = `<div class="empty-state">لا توجد إعلانات معتمدة حالياً</div>`;
    return;
  }
  refs.adminMarketplaceList.innerHTML = approved.map(ad => `
    <article class="stack-card" style="border-right: 3px solid var(--success);">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <h3 style="margin:0;">${escapeHtml(ad.title)}</h3>
        <span class="ad-status-badge approved">✅ معتمد</span>
      </div>
      <p style="margin-top:8px; color: var(--muted);">${escapeHtml(ad.description)}</p>
      <div class="stack-meta" style="margin-top:12px;">
        <span>الناشر: <strong>${escapeHtml(ad.ownerName)}</strong> (شقة ${escapeHtml(ad.ownerApartment)})</span>
        <span>النطاق: ${escapeHtml(ad.ownerScope)}</span>
        <span>الهاتف: ${escapeHtml(ad.contactPhone || "—")}</span>
        <span>${formatDate(ad.createdAt)}</span>
        <button class="danger-btn mini-btn" data-action="delete-ad-admin" data-id="${escapeHtml(ad.id)}" style="margin-right:auto;">🗑️ حذف رقابة</button>
      </div>
    </article>
  `).join("");
}

// --- 4. INTERACTIVE POLLS (الاستفتاءات) ---
function renderPolls() {
  if (!refs.pollsList || !state.resident) return;
  
  const scope = state.resident.scope;
  const list = (state.polls || []).filter(p => p.scope === "all" || p.scope === scope);
  
  if (!list.length) {
    refs.pollsList.innerHTML = `<div class="empty-state">لا توجد استفتاءات أو قرارات مفتوحة حالياً</div>`;
    return;
  }
  
  refs.pollsList.innerHTML = list.map(p => {
    const isClosed = p.status === "closed";
    const votes = p.votes || {};
    const totalVotes = Object.keys(votes).length;
    const myVote = votes[state.resident.uid];
    const hasVoted = myVote !== undefined;
    
    const optionsHtml = p.options.map((opt, optIndex) => {
      let optionVoteCount = 0;
      Object.values(votes).forEach(v => {
        if (v == optIndex) optionVoteCount++;
      });
      
      const percent = totalVotes > 0 ? Math.round((optionVoteCount / totalVotes) * 100) : 0;
      const isMyChoice = myVote == optIndex;
      
      if (!hasVoted && !isClosed) {
        return `
          <button class="poll-option-btn" data-action="vote" data-poll-id="${escapeHtml(p.id)}" data-option="${optIndex}">
            ${escapeHtml(opt)}
          </button>
        `;
      } else {
        return `
          <div class="poll-option-result-row">
            <div class="poll-option-percentage-bar ${isMyChoice ? 'voted' : ''}" style="width: ${percent}%;"></div>
            <div class="poll-option-text">
              ${isMyChoice ? '🔹 ' : ''}${escapeHtml(opt)}
              ${isMyChoice ? '<strong>(اختيارك)</strong>' : ''}
            </div>
            <div class="poll-option-percent">
              ${percent}% <small>(${optionVoteCount} صوت)</small>
            </div>
          </div>
        `;
      }
    }).join("");
    
    return `
      <div class="poll-card ${isClosed ? 'closed' : ''}">
        <div class="poll-header">
          <h4>${isClosed ? '🔒 استفتاء منتهي' : '📊 استفتاء نشط'}</h4>
          <span>${totalVotes} تصويت</span>
        </div>
        <p class="poll-question">${escapeHtml(p.question)}</p>
        <div class="poll-options">
          ${optionsHtml}
        </div>
        <div class="poll-footer">
          <span>النطاق: ${p.scope === 'all' ? 'عام' : 'العمارة'}</span>
          <span>تاريخ النشر: ${formatDate(p.createdAt)}</span>
        </div>
      </div>
    `;
  }).join("");
}

async function votePoll(pollId, optionIndex) {
  if (!state.resident) return;
  try {
    await db.ref(`polls/${pollId}/votes/${state.resident.uid}`).set(Number(optionIndex));
    toast("تم تسجيل صوتك بنجاح");
  } catch (err) {
    firebaseError(err);
  }
}

async function handleCreatePollSubmit(event) {
  event.preventDefault();
  const question = refs.pollQuestionInput.value.trim();
  const scopeType = refs.pollScope.value;
  const opt1 = refs.pollOpt1.value.trim();
  const opt2 = refs.pollOpt2.value.trim();
  const opt3 = refs.pollOpt3.value.trim();
  const opt4 = refs.pollOpt4.value.trim();
  
  if (!question || !opt1 || !opt2) return;
  
  const options = [opt1, opt2];
  if (opt3) options.push(opt3);
  if (opt4) options.push(opt4);
  
  let targetScope = "all";
  if (scopeType === "scope") {
    if (state.view === "admin") {
      targetScope = "all";
    } else if (state.resident) {
      targetScope = state.resident.scope;
    }
  }
  
  try {
    const pollRef = db.ref("polls").push();
    const newPoll = {
      id: pollRef.key,
      question,
      scope: targetScope,
      options,
      votes: {},
      status: "active",
      createdBy: state.view === "admin" ? "admin" : state.resident.uid,
      createdAt: TS
    };
    
    await pollRef.set(newPoll);
    refs.createPollDialog.close();
    refs.createPollForm.reset();
    toast("تم نشر الاستفتاء بنجاح");
  } catch (err) {
    firebaseError(err);
  }
}

function renderAdminPolls() {
  if (!refs.adminPollsList) return;
  const list = state.adminPolls || [];
  if (!list.length) {
    refs.adminPollsList.innerHTML = `<div class="empty-state">لا توجد استفتاءات منشورة حالياً</div>`;
    return;
  }
  
  refs.adminPollsList.innerHTML = list.map(p => {
    const isClosed = p.status === "closed";
    const votes = p.votes || {};
    const totalVotes = Object.keys(votes).length;
    
    return `
      <article class="stack-card">
        <div style="display:flex; justify-content:space-between; align-items:baseline;">
          <h3>${escapeHtml(p.question)}</h3>
          <span class="badge ${isClosed ? 'rejected' : 'approved'}">${isClosed ? 'مغلق' : 'نشط'}</span>
        </div>
        <div style="margin-top:12px;">
          <strong>الخيارات:</strong>
          <ul>
            ${p.options.map((opt, i) => {
              let count = 0;
              Object.values(votes).forEach(v => { if (v == i) count++; });
              const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
              return `<li>${escapeHtml(opt)}: ${pct}% (${count} صوت)</li>`;
            }).join("")}
          </ul>
        </div>
        <div class="stack-meta">
          <span>النطاق: ${escapeHtml(p.scope)}</span>
          <span>إجمالي الأصوات: ${totalVotes}</span>
          <span>${formatDate(p.createdAt)}</span>
          <div style="margin-right:auto; display:flex; gap:8px;">
            ${!isClosed ? `<button class="primary-btn mini-btn" data-action="close-poll" data-id="${escapeHtml(p.id)}">🔒 إغلاق</button>` : ""}
            <button class="danger-btn mini-btn" data-action="delete-poll" data-id="${escapeHtml(p.id)}">🗑️ حذف</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

async function closePollAdmin(id) {
  if (!confirm("هل تريد إغلاق الاستفتاء وإنهاء التصويت؟")) return;
  try {
    await db.ref(`polls/${id}`).update({ status: "closed" });
    toast("تم إغلاق الاستفتاء بنجاح");
  } catch (err) {
    firebaseError(err);
  }
}

async function deletePollAdmin(id) {
  if (!confirm("هل تريد حذف هذا الاستفتاء نهائياً؟")) return;
  try {
    await db.ref(`polls/${id}`).remove();
    toast("تم حذف الاستفتاء");
  } catch (err) {
    firebaseError(err);
  }
}

// --- 5. RESPONSIVE NAVIGATION & MORE PANEL CONTROLS ---
function updateBadges() {
  if (!state.resident) return;
  const uid = state.resident.uid;
  const scope = state.resident.scope;

  // 1. Private Chats Badge
  const privateUnread = state.userPrivateChats.reduce((sum, chat) => sum + (chat.unreadCount || 0), 0);
  if (refs.privateChatsBadge) {
    refs.privateChatsBadge.textContent = privateUnread;
    show(refs.privateChatsBadge, privateUnread > 0);
  }
  if (refs.mobilePrivateChatsBadge) {
    refs.mobilePrivateChatsBadge.textContent = privateUnread;
    show(refs.mobilePrivateChatsBadge, privateUnread > 0);
  }
  if (refs.homePrivateChatsBadge) {
    refs.homePrivateChatsBadge.textContent = privateUnread;
    show(refs.homePrivateChatsBadge, privateUnread > 0);
  }

  // 2. Notifications Badge
  const unreadAlerts = state.notifications.filter(n => !n.seen).length;
  if (refs.alertsBadge) {
    refs.alertsBadge.textContent = unreadAlerts;
    show(refs.alertsBadge, unreadAlerts > 0);
  }
  if (refs.moreNotificationsBadge) {
    refs.moreNotificationsBadge.textContent = unreadAlerts;
    show(refs.moreNotificationsBadge, unreadAlerts > 0);
  }
  if (refs.homeAlertsBadge) {
    refs.homeAlertsBadge.textContent = unreadAlerts;
    show(refs.homeAlertsBadge, unreadAlerts > 0);
  }

  // 3. Requests Badge
  const newRequests = (state.incomingRequests || []).filter(r => r.status === "pending").length;
  if (refs.requestsBadge) {
    refs.requestsBadge.textContent = newRequests;
    show(refs.requestsBadge, newRequests > 0);
  }
  if (refs.moreRequestsBadge) {
    refs.moreRequestsBadge.textContent = newRequests;
    show(refs.moreRequestsBadge, newRequests > 0);
  }
  if (refs.homeRequestsBadge) {
    refs.homeRequestsBadge.textContent = newRequests;
    show(refs.homeRequestsBadge, newRequests > 0);
  }

  // 4. Polls Badge (Active polls unvoted by this resident)
  const activeUnvotedPollsCount = (state.polls || []).filter(p => 
    p.status === "active" && 
    (p.scope === "all" || p.scope === scope) && 
    (!p.votes || p.votes[uid] === undefined)
  ).length;

  if (refs.pollsBadge) {
    refs.pollsBadge.textContent = activeUnvotedPollsCount;
    show(refs.pollsBadge, activeUnvotedPollsCount > 0);
  }
  if (refs.morePollsBadge) {
    refs.morePollsBadge.textContent = activeUnvotedPollsCount;
    show(refs.morePollsBadge, activeUnvotedPollsCount > 0);
  }
  if (refs.homePollsBadge) {
    refs.homePollsBadge.textContent = activeUnvotedPollsCount;
    show(refs.homePollsBadge, activeUnvotedPollsCount > 0);
  }

  // 5. Dues Badge (Updated dues record that hasn't been viewed yet)
  const lastViewedDues = Number(localStorage.getItem(`lastViewedDuesTime_${uid}`) || 0);
  const duesUpdated = Number(state.duesRecord?.updatedAt || 0);
  const hasNewDues = duesUpdated > lastViewedDues;
  
  if (refs.duesBadge) {
    refs.duesBadge.textContent = "جديد";
    show(refs.duesBadge, hasNewDues);
  }
  if (refs.moreDuesBadge) {
    refs.moreDuesBadge.textContent = "جديد";
    show(refs.moreDuesBadge, hasNewDues);
  }
  if (refs.homeDuesBadge) {
    refs.homeDuesBadge.textContent = "جديد";
    show(refs.homeDuesBadge, hasNewDues);
  }

  // 6. Maintenance/Complaints Badge (Admin responses not viewed yet)
  const lastViewedMaintenance = Number(localStorage.getItem(`lastViewedMaintenanceTime_${uid}`) || 0);
  const updatedComplaintsCount = (state.maintenanceRequests || []).filter(req => 
    req.requesterUid === uid && 
    req.updatedAt > lastViewedMaintenance && 
    req.status !== "pending"
  ).length;

  if (refs.maintenanceBadge) {
    refs.maintenanceBadge.textContent = updatedComplaintsCount;
    show(refs.maintenanceBadge, updatedComplaintsCount > 0);
  }
  if (refs.moreMaintenanceBadge) {
    refs.moreMaintenanceBadge.textContent = updatedComplaintsCount;
    show(refs.moreMaintenanceBadge, updatedComplaintsCount > 0);
  }
  if (refs.homeMaintenanceBadge) {
    refs.homeMaintenanceBadge.textContent = updatedComplaintsCount;
    show(refs.homeMaintenanceBadge, updatedComplaintsCount > 0);
  }

  // 7. More Tab Badge (Sum of all sub-features in More Panel)
  const totalMoreCount = unreadAlerts + newRequests + activeUnvotedPollsCount + (hasNewDues ? 1 : 0) + updatedComplaintsCount;
  if (refs.mobileMoreBadge) {
    refs.mobileMoreBadge.textContent = totalMoreCount;
    show(refs.mobileMoreBadge, totalMoreCount > 0);
  }
}

function handleMoreMenuAction(action) {
  if (action === "goToNeighbors") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "neighborsPanel");
  } else if (action === "goToChat") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "chatPanel");
  } else if (action === "goToPrivateChats") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "privateChatsPanel");
  } else if (action === "goToMarketplace") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "marketplacePanel");
  } else if (action === "goToRequests") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "residentRequestsPanel");
    switchMobileActiveTab("morePanel");
  } else if (action === "goToNotifications") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "notificationsPanel");
    switchMobileActiveTab("morePanel");
  } else if (action === "goToDues") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "duesPanel");
    switchMobileActiveTab("morePanel");
  } else if (action === "goToMaintenance") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "maintenancePanel");
    switchMobileActiveTab("morePanel");
  } else if (action === "goToPolls") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "pollsPanel");
    switchMobileActiveTab("morePanel");
  } else if (action === "goToBuildingAdmin") {
    switchTab(".nav-item", "#residentDashboard .tab-panel", "buildingAdminPanel");
    switchMobileActiveTab("morePanel");
  } else if (action === "goToEditProfile") {
    openResidentEditor(state.resident, "self");
  } else if (action === "showEmergency") {
    refs.emergencyContactsDialog.showModal();
  } else if (action === "logout") {
    signOut();
  }
}

function switchMobileActiveTab(tabId) {
  document.querySelectorAll(".bottom-nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
}

// Keep updateMobileBadges name compatible if called elsewhere
function updateMobileBadges() {
  updateBadges();
}

init();
