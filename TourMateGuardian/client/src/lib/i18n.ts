export type Language = 'en' | 'hi' | 'bn' | 'ta' | 'mr';

export interface Translations {
  // Auth
  welcome: string;
  signIn: string;
  phoneEmail: string;
  enterPhoneEmail: string;
  sendOtp: string;
  otpVerification: string;
  enterOtp: string;
  verify: string;
  resendOtp: string;
  logout: string;
  
  // Navigation
  home: string;
  safety: string;
  explore: string;
  bookings: string;
  profile: string;
  
  // Dashboard
  welcomeUser: string;
  safetyStatus: string;
  active: string;
  emergency: string;
  safeZone: string;
  bookRide: string;
  recentActivity: string;
  
  // Safety
  safetyCenter: string;
  currentLocation: string;
  emergencyAlert: string;
  reportIncident: string;
  familyShare: string;
  safeZones: string;
  addSafeZone: string;
  emergencyContacts: string;
  
  // Explore
  exploreDestinations: string;
  searchDestinations: string;
  popularDestinations: string;
  viewDetails: string;
  bestTime: string;
  lowCrowd: string;
  moderateCrowd: string;
  highCrowd: string;
  
  // Booking
  vehicleBooking: string;
  pickupLocation: string;
  destination: string;
  chooseVehicle: string;
  confirmBooking: string;
  bookingHistory: string;
  autoRickshaw: string;
  bikeTaxi: string;
  taxi: string;
  
  // Profile
  personalInfo: string;
  notifications: string;
  locationSharing: string;
  language: string;
  helpSupport: string;
  about: string;
  
  // Common
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  loading: string;
  error: string;
  success: string;
  confirm: string;
}

const translations: Record<Language, Translations> = {
  en: {
    // Auth
    welcome: "Welcome",
    signIn: "Sign In",
    phoneEmail: "Phone or Email",
    enterPhoneEmail: "Enter phone or email",
    sendOtp: "Send OTP",
    otpVerification: "OTP Verification",
    enterOtp: "Enter 6-digit OTP",
    verify: "Verify",
    resendOtp: "Resend OTP",
    logout: "Logout",
    
    // Navigation
    home: "Home",
    safety: "Safety",
    explore: "Explore",
    bookings: "Bookings",
    profile: "Profile",
    
    // Dashboard
    welcomeUser: "Welcome",
    safetyStatus: "Safety Status",
    active: "Active",
    emergency: "Emergency",
    safeZone: "Safe Zone",
    bookRide: "Book Ride",
    recentActivity: "Recent Activity",
    
    // Safety
    safetyCenter: "Safety Center",
    currentLocation: "Current Location",
    emergencyAlert: "Emergency Alert",
    reportIncident: "Report Incident",
    familyShare: "Family Share",
    safeZones: "Safe Zones",
    addSafeZone: "Add Safe Zone",
    emergencyContacts: "Emergency Contacts",
    
    // Explore
    exploreDestinations: "Explore Destinations",
    searchDestinations: "Search destinations",
    popularDestinations: "Popular Destinations",
    viewDetails: "View Details",
    bestTime: "Best Time",
    lowCrowd: "Low crowd",
    moderateCrowd: "Moderate crowd",
    highCrowd: "High crowd",
    
    // Booking
    vehicleBooking: "Vehicle Booking",
    pickupLocation: "Pickup Location",
    destination: "Destination",
    chooseVehicle: "Choose Vehicle",
    confirmBooking: "Confirm Booking",
    bookingHistory: "Booking History",
    autoRickshaw: "Auto Rickshaw",
    bikeTaxi: "Bike Taxi",
    taxi: "Taxi",
    
    // Profile
    personalInfo: "Personal Information",
    notifications: "Notifications",
    locationSharing: "Location Sharing",
    language: "Language",
    helpSupport: "Help & Support",
    about: "About",
    
    // Common
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    loading: "Loading...",
    error: "Error",
    success: "Success",
    confirm: "Confirm",
  },
  
  hi: {
    // Auth
    welcome: "स्वागत है",
    signIn: "साइन इन करें",
    phoneEmail: "फोन या ईमेल",
    enterPhoneEmail: "फोन या ईमेल दर्ज करें",
    sendOtp: "ओटीपी भेजें",
    otpVerification: "ओटीपी सत्यापन",
    enterOtp: "6-अंकीय ओटीपी दर्ज करें",
    verify: "सत्यापित करें",
    resendOtp: "ओटीपी पुनः भेजें",
    logout: "लॉग आउट",
    
    // Navigation
    home: "होम",
    safety: "सुरक्षा",
    explore: "एक्सप्लोर",
    bookings: "बुकिंग",
    profile: "प्रोफाइल",
    
    // Dashboard
    welcomeUser: "स्वागत है",
    safetyStatus: "सुरक्षा स्थिति",
    active: "सक्रिय",
    emergency: "आपातकाल",
    safeZone: "सुरक्षित क्षेत्र",
    bookRide: "राइड बुक करें",
    recentActivity: "हाल की गतिविधि",
    
    // Safety
    safetyCenter: "सुरक्षा केंद्र",
    currentLocation: "वर्तमान स्थान",
    emergencyAlert: "आपातकालीन अलर्ट",
    reportIncident: "घटना की रिपोर्ट करें",
    familyShare: "परिवार के साथ साझा करें",
    safeZones: "सुरक्षित क्षेत्र",
    addSafeZone: "सुरक्षित क्षेत्र जोड़ें",
    emergencyContacts: "आपातकालीन संपर्क",
    
    // Explore
    exploreDestinations: "गंतव्य एक्सप्लोर करें",
    searchDestinations: "गंतव्य खोजें",
    popularDestinations: "लोकप्रिय गंतव्य",
    viewDetails: "विवरण देखें",
    bestTime: "सबसे अच्छा समय",
    lowCrowd: "कम भीड़",
    moderateCrowd: "मध्यम भीड़",
    highCrowd: "अधिक भीड़",
    
    // Booking
    vehicleBooking: "वाहन बुकिंग",
    pickupLocation: "पिकअप स्थान",
    destination: "गंतव्य",
    chooseVehicle: "वाहन चुनें",
    confirmBooking: "बुकिंग की पुष्टि करें",
    bookingHistory: "बुकिंग इतिहास",
    autoRickshaw: "ऑटो रिक्शा",
    bikeTaxi: "बाइक टैक्सी",
    taxi: "टैक्सी",
    
    // Profile
    personalInfo: "व्यक्तिगत जानकारी",
    notifications: "सूचनाएं",
    locationSharing: "स्थान साझाकरण",
    language: "भाषा",
    helpSupport: "मदद और सहायता",
    about: "के बारे में",
    
    // Common
    save: "सेव करें",
    cancel: "रद्द करें",
    delete: "डिलीट करें",
    edit: "संपादित करें",
    loading: "लोड हो रहा है...",
    error: "त्रुटि",
    success: "सफल",
    confirm: "पुष्टि करें",
  },
  
  bn: {
    // Auth
    welcome: "স্বাগতম",
    signIn: "সাইন ইন করুন",
    phoneEmail: "ফোন বা ইমেইল",
    enterPhoneEmail: "ফোন বা ইমেইল লিখুন",
    sendOtp: "ওটিপি পাঠান",
    otpVerification: "ওটিপি যাচাই",
    enterOtp: "৬-সংখ্যার ওটিপি লিখুন",
    verify: "যাচাই করুন",
    resendOtp: "ওটিপি পুনরায় পাঠান",
    logout: "লগ আউট",
    
    // Navigation
    home: "হোম",
    safety: "নিরাপত্তা",
    explore: "অন্বেষণ",
    bookings: "বুকিং",
    profile: "প্রোফাইল",
    
    // Dashboard
    welcomeUser: "স্বাগতম",
    safetyStatus: "নিরাপত্তা অবস্থা",
    active: "সক্রিয়",
    emergency: "জরুরি",
    safeZone: "নিরাপদ এলাকা",
    bookRide: "রাইড বুক করুন",
    recentActivity: "সাম্প্রতিক কার্যকলাপ",
    
    // Safety
    safetyCenter: "নিরাপত্তা কেন্দ্র",
    currentLocation: "বর্তমান অবস্থান",
    emergencyAlert: "জরুরি সতর্কতা",
    reportIncident: "ঘটনা রিপোর্ট করুন",
    familyShare: "পরিবারের সাথে শেয়ার",
    safeZones: "নিরাপদ এলাকা",
    addSafeZone: "নিরাপদ এলাকা যোগ করুন",
    emergencyContacts: "জরুরি যোগাযোগ",
    
    // Explore
    exploreDestinations: "গন্তব্য অন্বেষণ করুন",
    searchDestinations: "গন্তব্য খুঁজুন",
    popularDestinations: "জনপ্রিয় গন্তব্য",
    viewDetails: "বিস্তারিত দেখুন",
    bestTime: "সর্বোত্তম সময়",
    lowCrowd: "কম ভিড়",
    moderateCrowd: "মাঝারি ভিড়",
    highCrowd: "বেশি ভিড়",
    
    // Booking
    vehicleBooking: "যানবাহন বুকিং",
    pickupLocation: "পিকআপ স্থান",
    destination: "গন্তব্য",
    chooseVehicle: "যানবাহন নির্বাচন করুন",
    confirmBooking: "বুকিং নিশ্চিত করুন",
    bookingHistory: "বুকিং ইতিহাস",
    autoRickshaw: "অটো রিকশা",
    bikeTaxi: "বাইক ট্যাক্সি",
    taxi: "ট্যাক্সি",
    
    // Profile
    personalInfo: "ব্যক্তিগত তথ্য",
    notifications: "বিজ্ঞপ্তি",
    locationSharing: "অবস্থান শেয়ারিং",
    language: "ভাষা",
    helpSupport: "সাহায্য ও সহায়তা",
    about: "সম্পর্কে",
    
    // Common
    save: "সংরক্ষণ করুন",
    cancel: "বাতিল করুন",
    delete: "মুছে ফেলুন",
    edit: "সম্পাদনা করুন",
    loading: "লোড হচ্ছে...",
    error: "ত্রুটি",
    success: "সফল",
    confirm: "নিশ্চিত করুন",
  },
  
  ta: {
    // Auth
    welcome: "வரவேற்கிறோம்",
    signIn: "உள்நுழைக",
    phoneEmail: "தொலைபேசி அல்லது மின்னஞ்சல்",
    enterPhoneEmail: "தொலைபேசி அல்லது மின்னஞ்சலை உள்ளிடவும்",
    sendOtp: "OTP அனுப்பவும்",
    otpVerification: "OTP சரிபார்ப்பு",
    enterOtp: "6-இலக்க OTP உள்ளிடவும்",
    verify: "சரிபார்க்கவும்",
    resendOtp: "OTP மீண்டும் அனுப்பவும்",
    logout: "வெளியேறவும்",
    
    // Navigation
    home: "வீடு",
    safety: "பாதுகாப்பு",
    explore: "ஆராயுங்கள்",
    bookings: "முன்பதிவுகள்",
    profile: "சுயவிவரம்",
    
    // Dashboard
    welcomeUser: "வரவேற்கிறோம்",
    safetyStatus: "பாதுகாப்பு நிலை",
    active: "செயலில்",
    emergency: "அவசரநிலை",
    safeZone: "பாதுகாப்பு மண்டலம்",
    bookRide: "பயணம் பதிவு செய்யுங்கள்",
    recentActivity: "சமீபத்திய செயல்பாடு",
    
    // Safety
    safetyCenter: "பாதுகாப்பு மையம்",
    currentLocation: "தற்போதைய இடம்",
    emergencyAlert: "அவசர எச்சரிக்கை",
    reportIncident: "சம்பவத்தைப் புகாரளிக்கவும்",
    familyShare: "குடும்பத்துடன் பகிரவும்",
    safeZones: "பாதுகாப்பு மண்டலங்கள்",
    addSafeZone: "பாதுகாப்பு மண்டலத்தைச் சேர்க்கவும்",
    emergencyContacts: "அவசர தொடர்புகள்",
    
    // Explore
    exploreDestinations: "இடங்களை ஆராயுங்கள்",
    searchDestinations: "இடங்களைத் தேடுங்கள்",
    popularDestinations: "பிரபலமான இடங்கள்",
    viewDetails: "விவரங்களைப் பார்க்கவும்",
    bestTime: "சிறந்த நேரம்",
    lowCrowd: "குறைந்த கூட்டம்",
    moderateCrowd: "மிதமான கூட்டம்",
    highCrowd: "அதிக கூட்டம்",
    
    // Booking
    vehicleBooking: "வாகன முன்பதிவு",
    pickupLocation: "எடுத்துச் செல்லும் இடம்",
    destination: "இலக்கு",
    chooseVehicle: "வாகனத்தைத் தேர்ந்தெடுக்கவும்",
    confirmBooking: "முன்பதிவை உறுதிப்படுத்தவும்",
    bookingHistory: "முன்பதிவு வரலாறு",
    autoRickshaw: "ஆட்டோ ரிக்ஷா",
    bikeTaxi: "பைக் டாக்ஸி",
    taxi: "டாக்ஸி",
    
    // Profile
    personalInfo: "தனிப்பட்ட தகவல்",
    notifications: "அறிவிப்புகள்",
    locationSharing: "இட பகிர்வு",
    language: "மொழி",
    helpSupport: "உதவி & ஆதரவு",
    about: "பற்றி",
    
    // Common
    save: "சேமிக்கவும்",
    cancel: "ரத்துசெய்யவும்",
    delete: "நீக்கவும்",
    edit: "திருத்தவும்",
    loading: "ஏற்றுகிறது...",
    error: "பிழை",
    success: "வெற்றி",
    confirm: "உறுதிப்படுத்தவும்",
  },
  
  mr: {
    // Auth
    welcome: "स्वागत आहे",
    signIn: "साइन इन करा",
    phoneEmail: "फोन किंवा ईमेल",
    enterPhoneEmail: "फोन किंवा ईमेल टाका",
    sendOtp: "OTP पाठवा",
    otpVerification: "OTP पडताळणी",
    enterOtp: "6-अंकी OTP टाका",
    verify: "पडताळा",
    resendOtp: "OTP पुन्हा पाठवा",
    logout: "लॉग आउट",
    
    // Navigation
    home: "होम",
    safety: "सुरक्षा",
    explore: "एक्सप्लोर",
    bookings: "बुकिंग",
    profile: "प्रोफाइल",
    
    // Dashboard
    welcomeUser: "स्वागत आहे",
    safetyStatus: "सुरक्षा स्थिती",
    active: "सक्रिय",
    emergency: "आपत्कालीन",
    safeZone: "सुरक्षित क्षेत्र",
    bookRide: "राइड बुक करा",
    recentActivity: "अलीकडील क्रियाकलाप",
    
    // Safety
    safetyCenter: "सुरक्षा केंद्र",
    currentLocation: "सध्याचे स्थान",
    emergencyAlert: "आपत्कालीन अलर्ट",
    reportIncident: "घटनेची तक्रार करा",
    familyShare: "कुटुंबासोबत शेअर करा",
    safeZones: "सुरक्षित क्षेत्र",
    addSafeZone: "सुरक्षित क्षेत्र जोडा",
    emergencyContacts: "आपत्कालीन संपर्क",
    
    // Explore
    exploreDestinations: "स्थळे एक्सप्लोर करा",
    searchDestinations: "स्थळे शोधा",
    popularDestinations: "लोकप्रिय स्थळे",
    viewDetails: "तपशील पहा",
    bestTime: "सर्वोत्तम वेळ",
    lowCrowd: "कमी गर्दी",
    moderateCrowd: "मध्यम गर्दी",
    highCrowd: "जास्त गर्दी",
    
    // Booking
    vehicleBooking: "वाहन बुकिंग",
    pickupLocation: "पिकअप स्थान",
    destination: "गंतव्य",
    chooseVehicle: "वाहन निवडा",
    confirmBooking: "बुकिंग पुष्टी करा",
    bookingHistory: "बुकिंग इतिहास",
    autoRickshaw: "ऑटो रिक्षा",
    bikeTaxi: "बाइक टॅक्सी",
    taxi: "टॅक्सी",
    
    // Profile
    personalInfo: "वैयक्तिक माहिती",
    notifications: "सूचना",
    locationSharing: "स्थान शेअरिंग",
    language: "भाषा",
    helpSupport: "मदत आणि सहाय्य",
    about: "बद्दल",
    
    // Common
    save: "सेव्ह करा",
    cancel: "रद्द करा",
    delete: "डिलीट करा",
    edit: "संपादित करा",
    loading: "लोड होत आहे...",
    error: "त्रुटी",
    success: "यश",
    confirm: "पुष्टी करा",
  }
};

export function getTranslations(language: Language): Translations {
  return translations[language] || translations.en;
}

export const languages: { code: Language; name: string; nativeName: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' }
];
