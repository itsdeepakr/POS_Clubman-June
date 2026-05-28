import React from "react";
import {
  Waves,
  Trophy,
  Dumbbell,
  Activity,
  Gamepad2,
  Building2,
  Presentation,
  Bed,
  FileText,
  HelpCircle,
  Phone,
  User,
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle
} from "lucide-react";

interface EmojiIconProps {
  emoji: string;
  className?: string;
}

export const EmojiIcon: React.FC<EmojiIconProps> = ({ emoji, className = "w-5 h-5 text-primary" }) => {
  // Map standard emojis used in the app to Lucide React icons
  switch (emoji) {
    // Facility Emojis
    case "🏊":
      return <Waves className={className} />;
    case "🎾":
      return <Trophy className={className} />;
    case "🏸":
      return <Activity className={className} />;
    case "🎱":
      return <Gamepad2 className={className} />;
    case "🏛️":
      return <Building2 className={className} />;
    case "📋":
      return <Presentation className={className} />;
    case "🛏️":
      return <Bed className={className} />;
    case "🏋️":
      return <Dumbbell className={className} />;
    
    // UI details
    case "📞":
      return <Phone className={className} />;
    case "📝":
      return <FileText className={className} />;
    case "👤":
      return <User className={className} />;
    case "👥":
      return <Users className={className} />;
    case "📅":
      return <Calendar className={className} />;
    case "✅":
      return <CheckCircle2 className={className} />;
    case "❌":
      return <XCircle className={className} />;
    case "⚠️":
      return <AlertCircle className={className} />;
      
    default:
      // Fallback to text if no matching emoji icon is found
      return <span className="text-xl leading-none">{emoji}</span>;
  }
};
