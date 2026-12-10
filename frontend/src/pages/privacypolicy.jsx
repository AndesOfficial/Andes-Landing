import { FaShieldAlt, FaUserCheck, FaEnvelope, FaLock, FaBell, FaSyncAlt, FaPhoneAlt } from "react-icons/fa";
import { Helmet } from "react-helmet-async";

// Static data outside component to prevent per-render re-allocation
const sections = [
    {
        number: "01",
        title: "Information We Collect",
        icon: FaUserCheck,
        content: [
            "We collect personal information from our customers through various sources, including:",
            "• Customer registration via our website or mobile application.",
            "• Information provided during support calls or WhatsApp interactions.",
            "• Order details, delivery addresses, and payment method preferences.",
            "• Device information and usage data when you access our digital platforms."
        ]
    },
    {
        number: "02",
        title: "How We Use Your Information",
        icon: FaShieldAlt,
        content: [
            "Any information shared with us is used only with your consent and for the following purposes:",
            "• Order processing, pickup scheduling, and delivery coordination.",
            "• Sending order status updates and service notifications.",
            "• Improving our services based on customer feedback.",
            "• Sharing relevant promotions and new service announcements (you may opt out at any time)."
        ]
    },
    {
        number: "03",
        title: "Communication Channels",
        icon: FaPhoneAlt,
        content: [
            "We may contact you using the following methods to keep you informed:",
            "• Telephone calls and WhatsApp messages.",
            "• SMS / Text messages.",
            "• Email communications.",
            "We will never contact you for purposes unrelated to your ANDES service experience."
        ]
    },
    {
        number: "04",
        title: "Data Protection",
        icon: FaLock,
        content: [
            "We implement strict security measures to protect your information from unauthorized access, disclosure, alteration, or destruction.",
            "Your data is stored on secure servers and is accessible only to authorized ANDES personnel.",
            "We do not sell, trade, or transfer your personal information to outside parties without your explicit consent."
        ]
    },
    {
        number: "05",
        title: "Third-Party Disclosure",
        icon: FaShieldAlt,
        content: [
            "We do not sell or share personal data with unauthorized third parties.",
            "We may share limited data with trusted service partners (e.g., payment processors, logistics providers) solely to fulfill your order.",
            "All third-party partners are bound by confidentiality agreements."
        ]
    },
    {
        number: "06",
        title: "Notifications & Marketing",
        icon: FaBell,
        content: [
            "• We may send you service updates, promotional offers, and laundry tips.",
            "• You may opt out of marketing communications at any time by contacting us.",
            "• Transactional messages (order confirmations, delivery updates) cannot be opted out of as they are essential to the service."
        ]
    },
    {
        number: "07",
        title: "Consent",
        icon: FaUserCheck,
        content: [
            "By providing your personal information to ANDES, you expressly consent to its collection and use in accordance with this Privacy Policy.",
            "You have the right to request access to, correction of, or deletion of your personal data at any time by contacting us at care@andes.co.in."
        ]
    },
    {
        number: "08",
        title: "Contact & Support",
        icon: FaEnvelope,
        content: [
            "Email: care@andes.co.in",
            "Phone: +91 86260 76578",
            "Registered Office: Lodha Supremus, Tower II, B-603, Wagle Industrial Estate, Thane West, Maharashtra 400604"
        ]
    },
    {
        number: "09",
        title: "Updates to This Policy",
        icon: FaSyncAlt,
        content: [
            "We may update this Privacy Policy periodically to reflect changes in our practices or legal requirements.",
            "Any significant changes will be communicated through our website or via email.",
            "Continued use of our services after policy updates constitutes your acceptance of the revised Privacy Policy."
        ]
    }
];

const PrivacyPolicy = () => {
    return (
        <>
            <Helmet>
                <title>ANDES Services - Privacy Policy</title>
                <meta
                    name="description"
                    content="Read the Privacy Policy for ANDES Services Pvt. Ltd. — how we collect, use, and protect your personal information."
                />
                <link rel="canonical" href="https://andes.co.in/privacypolicy" />
            </Helmet>

            <div className="min-h-screen bg-[#F6F4EF] font-sans text-[#081B33]">
                {/* ─── DEEP INK EDITORIAL HERO ─── */}
                <div className="relative overflow-hidden bg-[#07172C] pt-24 pb-12 sm:pt-32 sm:pb-16">
                    <div
                        className="pointer-events-none absolute -top-24 -right-24 w-[440px] h-[440px] rounded-full opacity-25 blur-3xl"
                        style={{ background: "radial-gradient(circle, #0A6FD8 0%, transparent 70%)" }}
                    />

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center text-white">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold text-white/90 mb-5">
                            <FaShieldAlt className="text-[#7CC4FF]" />
                            <span>Legal Documentation</span>
                        </div>
                        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] mb-3 text-white">
                            Privacy Policy
                        </h1>
                        <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                            Your privacy matters to us. Here&apos;s everything about how we collect, use, and protect your personal information.
                        </p>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
                    {/* ─── INTRO CARD ─── */}
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E1D8] shadow-soft mb-8 sm:mb-10">
                        <h3 className="font-display text-xl font-extrabold text-[#081B33] mb-2.5 tracking-tight">
                            ANDES Services Private Limited
                        </h3>
                        <p className="text-[#526071] text-sm sm:text-[15px] leading-relaxed">
                            At ANDES, we are committed to safeguarding your privacy. This policy explains what personal data we collect,
                            why we collect it, and how we use it to provide you with the best laundry and garment care experience in Pune.
                        </p>
                        <div className="flex flex-wrap gap-2.5 mt-5 pt-5 border-t border-[#EDE9E0]">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#526071] bg-[#F6F4EF] px-3 py-1.5 rounded-full border border-[#E5E1D8]">
                                <FaShieldAlt className="text-[#0A6FD8]" /> GDPR Aligned
                            </div>
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#526071] bg-[#F6F4EF] px-3 py-1.5 rounded-full border border-[#E5E1D8]">
                                <FaLock className="text-[#0A6FD8]" /> Data Secure
                            </div>
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#526071] bg-[#F6F4EF] px-3 py-1.5 rounded-full border border-[#E5E1D8]">
                                <FaSyncAlt className="text-[#0A6FD8]" /> Last Updated: March 2026
                            </div>
                        </div>
                    </div>

                    {/* ─── SECTIONS GRID ─── */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                        {sections.map((section) => {
                            const IconComponent = section.icon;
                            return (
                                <div
                                    key={section.number}
                                    className="bg-white rounded-3xl p-6 sm:p-7 relative border border-[#E5E1D8] hover:border-[#0A6FD8]/30 transition-colors flex flex-col h-full"
                                >
                                    <div className="flex items-center gap-4 mb-4 pb-4 border-b border-[#EDE9E0]">
                                        <div className="w-12 h-12 rounded-2xl bg-[#EDF5FD] flex items-center justify-center shrink-0">
                                            <IconComponent className="text-lg text-[#0A6FD8]" />
                                        </div>
                                        <div>
                                            <span className="font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-widest block mb-0.5">Section {section.number}</span>
                                            <h2 className="font-display text-lg sm:text-xl font-bold text-[#081B33] leading-tight">
                                                {section.title}
                                            </h2>
                                        </div>
                                    </div>
                                    <div className="space-y-3 flex-grow">
                                        {section.content.map((paragraph, pIndex) => {
                                            const isBullet = paragraph.startsWith("•");
                                            const text = isBullet ? paragraph.substring(1).trim() : paragraph;
                                            return (
                                                <div key={pIndex} className={`flex ${isBullet ? "items-start gap-2.5" : ""}`}>
                                                    {isBullet && (
                                                        <div className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8] mt-2 shrink-0" />
                                                    )}
                                                    <p className={`text-sm leading-relaxed ${isBullet ? "text-[#081B33] font-medium" : "text-[#526071]"}`}>
                                                        {text}
                                                    </p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </>
    );
};

export default PrivacyPolicy;
