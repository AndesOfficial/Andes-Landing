import { FaClock, FaTruck, FaShieldAlt, FaMapMarkerAlt, FaPhoneAlt, FaFileContract, FaCheckCircle, FaInfoCircle } from "react-icons/fa";
import { Helmet } from "react-helmet-async";

// Static data moved outside to prevent re-allocation on every render
const sections = [
        {
            number: "01",
            title: "Contractual Relationship",
            icon: FaFileContract,
            content: [
                "These Terms & Conditions ('Terms') govern your access to and use of services provided by ANDES Services Private Limited ('ANDES', 'we', 'us', 'our'), including our website, mobile applications, and offline services (collectively, the 'Services').",
                "By accessing or using our Services, you agree to be bound by these Terms. If you do not agree, you may not use our Services.",
                "ANDES reserves the right to modify these Terms at any time. Continued use of Services after updates constitutes acceptance of the revised Terms."
            ]
        },
        {
            number: "02",
            title: "Services",
            icon: FaTruck,
            content: [
                "ANDES provides professional laundry and garment care services including:",
                "✓ Laundry and washing",
                "✓ Dry cleaning",
                "✓ Ironing and finishing",
                "✓ Doorstep pickup and delivery",
                "All services are performed using standard industry practices. While we aim for high-quality results, outcomes may vary depending on fabric condition and garment characteristics."
            ]
        },
        {
            number: "03",
            title: "User Obligations",
            icon: FaShieldAlt,
            content: [
                "By using our Services, you agree that:",
                "• You will provide accurate information during order placement.",
                "• You will not use the Services for unlawful purposes.",
                "• You will ensure garments are suitable for cleaning.",
                "You are solely responsible for all activity conducted under your account or request."
            ]
        },
        {
            number: "04",
            title: "Orders, Pickup & Verification",
            icon: FaClock,
            content: [
                "• All garments/items are counted at the time of pickup.",
                "• The quantity recorded digitally or on the pickup receipt shall be considered final and binding.",
                "• Customers must verify the count at pickup.",
                "ANDES shall not be responsible for any discrepancies reported after pickup confirmation."
            ]
        },
        {
            number: "05",
            title: "Pricing & Billing",
            icon: FaTruck,
            content: [
                "• Prices vary depending on garment type, fabric, and treatment required.",
                "• Final pricing is determined after inspection at our facility.",
                "• Customers will be informed of any changes, if applicable.",
                "Accepted payment methods: UPI | Debit/Credit Cards | Wallets | Cash",
                "ANDES reserves the right to revise pricing without prior notice."
            ]
        },
        {
            number: "06",
            title: "Delivery Terms",
            icon: FaClock,
            content: [
                "• Standard delivery timelines: 24–48 hours.",
                "• Timelines may vary based on service type and operational conditions.",
                "Delivery Attempts: Up to three (3) attempts will be made. If unsuccessful due to customer unavailability, the order may be marked as completed and additional charges may apply."
            ]
        },
        {
            number: "07",
            title: "Cleaning Process & Limitations",
            icon: FaShieldAlt,
            content: [
                "Garment cleaning is a technical process. While ANDES uses professional methods:",
                "• Stain removal is not guaranteed.",
                "• Certain stains may be permanent due to fabric nature, chemical reactions, or prior damage/treatment.",
                "We will notify customers where possible if risks are identified."
            ]
        },
        {
            number: "08",
            title: "Damage, Loss & Compensation",
            icon: FaShieldAlt,
            content: [
                "ANDES handles all garments with care. However, in case of damage or loss attributable to our processing:",
                "▪ Maximum Compensation: 5x the service charge OR Rs. 3,000 per item (whichever is lower)",
                "▪ Claim Window: 48-72 hours of delivery",
                "▪ Garment Retention: ANDES may retain the garment upon compensation"
            ]
        },
        {
            number: "09",
            title: "Exclusions of Liability",
            icon: FaShieldAlt,
            content: [
                "ANDES shall not be liable for:",
                "• Color bleeding, shrinkage, or fabric deterioration.",
                "• Pre-existing damage or weak fabrics.",
                "• Damage to embellishments (buttons, zippers, embroidery, etc.).",
                "• Items left inside garments (cash, valuables, accessories).",
                "All garments are processed at the customer's risk for inherent defects."
            ]
        },
        {
            number: "10",
            title: "Customer Responsibilities",
            icon: FaShieldAlt,
            content: [
                "Customers are required to:",
                "• Inspect garments at the time of delivery.",
                "• Report issues immediately.",
                "• Remove valuables before handing over garments.",
                "• Provide accurate contact and delivery details.",
                "Failure to comply may result in denial of claims."
            ]
        },
        {
            number: "11",
            title: "Storage & Unclaimed Items",
            icon: FaClock,
            content: [
                "• Orders not collected within 15 days may attract storage charges.",
                "• After 30 days, ANDES shall not be responsible for loss, damage, or deterioration."
            ]
        },
        {
            number: "12",
            title: "Cancellation & Rescheduling",
            icon: FaClock,
            content: [
                "• Orders may be cancelled free of charge before pickup.",
                "• Late cancellations or rescheduling may incur charges."
            ]
        },
        {
            number: "13",
            title: "Refund Policy",
            icon: FaTruck,
            content: [
                "Refunds may be provided in cases of service failure, incorrect billing, or duplicate payments.",
                "Refund processing timeline: 7-10 working days (for online payments). All refunds are subject to internal verification."
            ]
        },
        {
            number: "14",
            title: "Force Majeure",
            icon: FaShieldAlt,
            content: [
                "ANDES shall not be liable for delays or service failures caused by events beyond its control, including:",
                "• Natural disasters",
                "• Government restrictions",
                "• Power or water shortages",
                "• Transport disruptions"
            ]
        },
        {
            number: "15",
            title: "Termination",
            icon: FaShieldAlt,
            content: [
                "ANDES reserves the right to suspend or terminate Services in case of:",
                "• Violation of Terms",
                "• Non-payment of dues",
                "• Misuse or abuse of Services"
            ]
        },
        {
            number: "16",
            title: "Privacy",
            icon: FaShieldAlt,
            content: [
                "Customer information is collected and used only for order processing, communication, and service improvement.",
                "We do not sell or share personal data with unauthorized third parties."
            ]
        },
        {
            number: "17",
            title: "Intellectual Property",
            icon: FaFileContract,
            content: [
                "All content, trademarks, branding, and materials related to ANDES are owned by the company. Unauthorized use is strictly prohibited."
            ]
        },
        {
            number: "18",
            title: "Limitation of Liability",
            icon: FaShieldAlt,
            content: [
                "To the maximum extent permitted by law, ANDES shall not be liable for:",
                "• Indirect or consequential damages.",
                "• Loss of profits, revenue, or business.",
                "• Delays beyond reasonable control."
            ]
        },
        {
            number: "19",
            title: "Governing Law & Jurisdiction",
            icon: FaFileContract,
            content: [
                "These Terms shall be governed by the laws of India.",
                "All disputes shall be subject to the exclusive jurisdiction of courts in Pune, Maharashtra."
            ]
        },
        {
            number: "20",
            title: "Contact Information",
            icon: FaPhoneAlt,
            content: [
                "Email: care@andes.co.in",
                "Phone: +91 86260 76578",
                "Registered Office: Lodha Supremus, Tower II, B-603, Wagle Industrial Estate, Thane West, Maharashtra 400604"
            ]
        }
];

const TermsAndConditions = () => {
    return (
        <>
            <Helmet>
                <title>ANDES Services - Terms &amp; Conditions</title>
                <meta
                    name="description"
                    content="Read the Terms & Conditions for ANDES Services Pvt. Ltd. professional laundry and garment care services. Version 1.0, Effective March 2025."
                />
                <link rel="canonical" href="https://andes.co.in/other" />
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
                            <FaInfoCircle className="text-[#7CC4FF]" />
                            <span>Legal Documentation</span>
                        </div>
                        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] mb-3 text-white">
                            Terms &amp; Conditions
                        </h1>
                        <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                            Everything you need to know about our services, guarantees, and policies before using ANDES professional garment care.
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
                            These Terms &amp; Conditions constitute a legally binding agreement between you and ANDES Services Private Limited.
                            Please read them carefully before using our services. By accessing or using any of our services, you acknowledge that you have
                            read, understood, and agree to be bound by these Terms.
                        </p>
                        <div className="flex flex-wrap gap-2.5 mt-5 pt-5 border-t border-[#EDE9E0]">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#526071] bg-[#F6F4EF] px-3 py-1.5 rounded-full border border-[#E5E1D8]"><FaFileContract className="text-[#0A6FD8]"/> Version 1.0</div>
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#526071] bg-[#F6F4EF] px-3 py-1.5 rounded-full border border-[#E5E1D8]"><FaClock className="text-[#0A6FD8]"/> Effective: March 2025</div>
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#526071] bg-[#F6F4EF] px-3 py-1.5 rounded-full border border-[#E5E1D8]"><FaMapMarkerAlt className="text-[#0A6FD8]"/> Thane West, Maharashtra</div>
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
                                            const isBullet = paragraph.startsWith("•") || paragraph.startsWith("▪") || paragraph.startsWith("✓");
                                            const text = isBullet ? paragraph.substring(1).trim() : paragraph;

                                            return (
                                                <div key={pIndex} className={`flex ${isBullet ? "items-start gap-2.5" : ""}`}>
                                                    {isBullet && <FaCheckCircle className="text-emerald-600 mt-1 shrink-0 text-xs" />}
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

export default TermsAndConditions;

