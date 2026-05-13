import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// @ts-ignore
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// ════════════════════════════════════════════════════════
// Constants
// ════════════════════════════════════════════════════════
const COLORS = {
  PRIMARY: "#EE4D2D",
  SECONDARY: "#f5f5f5",
  TEXT_DARK: "#333333",
  TEXT_LIGHT: "#999999",
  USER_MESSAGE: "#EE4D2D",
  BOT_MESSAGE: "#f5f5f5",
  BORDER: "#e0e0e0",
  SUCCESS: "#10b981",
  WARNING: "#f59e0b",
};

interface Message {
  id: string;
  type: "user" | "bot";
  text?: string;
  quickReplies?: string[];
  image?: string;
  time: string;
}

interface ChatBotProps {
  navigation: any;
}

// ════════════════════════════════════════════════════════
// Main Component
// ════════════════════════════════════════════════════════
const ChatAI: React.FC<ChatBotProps> = ({ navigation }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "bot",
      text: "Xin chào! 👋 Tôi là FoodBee Bot, sẵn sàng giúp bạn. Bạn cần hỗ trợ gì?",
      quickReplies: [
        "Làm cách nào để đặt hàng?",
        "Về chính sách giao hàng",
        "Mã giảm giá",
        "Liên hệ hỗ trợ",
      ],
      time: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // FAQ data
  const FAQData: Record<string, string> = {
    "Làm cách nào để đặt hàng?":
      "Để đặt hàng:\n1. Mở ứng dụng\n2. Chọn nhà hàng yêu thích\n3. Chọn các món ăn\n4. Xác nhận địa chỉ giao hàng\n5. Thanh toán\n6. Chờ giao hàng",
    "Về chính sách giao hàng":
      "Chính sách giao hàng:\n• Thời gian giao: 30-45 phút\n• Phí giao hàng: 0-15k tùy khoảng cách\n• Miễn phí giao cho đơn hàng từ 50k\n• Hỗ trợ giao 24/7",
    "Mã giảm giá":
      "Các khuyến mại:\n• WELCOME: Giảm 30% đơn đầu (tối đa 50k)\n• FREESHIP: Miễn phí vận chuyển\n• SUMMER20: Giảm 20% mọi đơn\nXem thêm trong mục 'Voucher' của ứng dụng",
    "Liên hệ hỗ trợ":
      "Liên hệ hỗ trợ khách hàng:\n📞 Hotline: 1900 6363\n📧 Email: support@foodbee.com\n💬 Chat trực tiếp trong ứng dụng\n⏰ Thời gian: 24/7",
    "Thanh toán":
      "Phương thức thanh toán:\n• Thẻ tín dụng/Debit\n• Ví điện tử (MoMo, Zalopay)\n• Thanh toán khi nhận hàng\nTất cả các giao dịch được bảo mật với SSL",
    "Hủy đơn hàng":
      "Để hủy đơn hàng:\n1. Vào mục 'Đơn hàng' trong ứng dụng\n2. Chọn đơn cần hủy\n3. Nhấn 'Hủy đơn'\nLưu ý: Chỉ có thể hủy trước khi nhà hàng xác nhận",
    "Chất lượng sản phẩm":
      "Đảm bảo chất lượng:\n• Thực phẩm tươi mới từ nhà hàng\n• Đóng gói cẩn thận\n• Giao nhanh để giữ chất lượng\nNếu có vấn đề, liên hệ hỗ trợ ngay",
    "Khách hàng mới":
      "Chào mừng bạn!\n• Hãy xem các nhà hàng gần bạn\n• Đăng ký tài khoản để bắt đầu\n• Nhận mã giảm giá WELCOME\n• Thêm địa chỉ giao hàng của bạn\nBắt đầu đặt hàng ngay nào! 🚀",
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSendMessage = (text: string = inputText) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      text: text.trim(),
      time: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    // Simulate bot response delay
    setTimeout(() => {
      const botResponse = getBotResponse(text.trim());
      setMessages((prev) => [...prev, botResponse]);
      setIsLoading(false);
    }, 800);
  };

  const getBotResponse = (userInput: string): Message => {
    const lowerInput = userInput.toLowerCase();

    // Check if it's a FAQ
    for (const [key, value] of Object.entries(FAQData)) {
      if (lowerInput.includes(key.toLowerCase())) {
        return {
          id: Date.now().toString(),
          type: "bot",
          text: value,
          time: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
      }
    }

    // Default responses for common queries
    if (
      lowerInput.includes("xin chào") ||
      lowerInput.includes("hello") ||
      lowerInput.includes("hi")
    ) {
      return {
        id: Date.now().toString(),
        type: "bot",
        text: "Xin chào! 👋 Tôi đây! Bạn cần hỗ trợ gì? Tôi có thể giúp bạn với các câu hỏi về đặt hàng, giao hàng, thanh toán, v.v.",
        quickReplies: [
          "Làm cách nào để đặt hàng?",
          "Mã giảm giá",
          "Liên hệ hỗ trợ",
        ],
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
    }

    // Default response
    return {
      id: Date.now().toString(),
      type: "bot",
      text: "Cảm ơn bạn đã hỏi! 😊 Tôi có thể giúp bạn với:\n• Cách đặt hàng\n• Chính sách giao hàng\n• Các mã giảm giá\n• Phương thức thanh toán\n• Hỗ trợ kỹ thuật\n\nBạn muốn biết gì thêm?",
      quickReplies: [
        "Làm cách nào để đặt hàng?",
        "Thanh toán",
        "Liên hệ hỗ trợ",
      ],
      time: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const renderMessage = (item: Message) => {
    const isUser = item.type === "user";

    return (
      <View
        key={item.id}
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.botMessageContainer,
        ]}
      >
        {!isUser && (
          <View style={styles.botAvatar}>
            <Ionicons name="chatbubble-ellipses" size={20} color="#FFF" />
          </View>
        )}

        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.botBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser ? styles.userText : styles.botText,
            ]}
          >
            {item.text}
          </Text>
          <Text style={styles.messageTime}>{item.time}</Text>
        </View>

        {isUser && (
          <View style={styles.userAvatar}>
            <Ionicons name="person-circle" size={24} color={COLORS.PRIMARY} />
          </View>
        )}
      </View>
    );
  };

  const renderQuickReply = (message: Message) => {
    if (!message.quickReplies || message.type === "user") return null;

    return (
      <View key={`quick-${message.id}`} style={styles.quickRepliesContainer}>
        {message.quickReplies.map((reply, index) => (
          <TouchableOpacity
            key={index}
            style={styles.quickReplyButton}
            onPress={() => handleSendMessage(reply)}
            activeOpacity={0.7}
          >
            <Text style={styles.quickReplyText}>{reply}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
        >
          <Ionicons name="chevron-back" size={24} color={COLORS.TEXT_DARK} />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <View style={styles.botStatusContainer}>
            <View style={styles.botStatusDot} />
            <Text style={styles.headerTitle}>Shoppe Food Bot</Text>
          </View>
          <Text style={styles.headerSubtitle}>Online - Luôn sẵn sàng</Text>
        </View>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Notification", { botChat: true })
          }
          hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
        >
          <Ionicons name="information-circle-outline" size={24} color={COLORS.PRIMARY} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View key={message.id}>
            {renderMessage(message)}
            {renderQuickReply(message)}
          </View>
        ))}

        {isLoading && (
          <View style={styles.loadingContainer}>
            <View style={styles.botAvatar}>
              <Ionicons name="chatbubble-ellipses" size={20} color="#FFF" />
            </View>
            <View style={styles.typingBubble}>
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.inputContainer}
      >
        <View style={styles.inputWrapper}>
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Nhập câu hỏi của bạn..."
              placeholderTextColor={COLORS.TEXT_LIGHT}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              editable={!isLoading}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.sendButton,
              (!inputText.trim() || isLoading) &&
                styles.sendButtonDisabled,
            ]}
            onPress={() => handleSendMessage()}
            disabled={!inputText.trim() || isLoading}
            activeOpacity={0.7}
          >
            <Ionicons
              name="send"
              size={20}
              color={!inputText.trim() || isLoading ? COLORS.TEXT_LIGHT : "#FFF"}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ════════════════════════════════════════════════════════
// Styles
// ════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("2%"),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },

  headerContent: {
    flex: 1,
    marginLeft: wp("3%"),
  },

  botStatusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },

  botStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.SUCCESS,
    marginRight: 6,
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.TEXT_DARK,
  },

  headerSubtitle: {
    fontSize: 12,
    color: COLORS.TEXT_LIGHT,
  },

  // Messages Container
  messagesContainer: {
    flex: 1,
  },

  messagesContent: {
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("2%"),
  },

  // Message
  messageContainer: {
    marginVertical: hp("1%"),
    flexDirection: "row",
    alignItems: "flex-end",
  },

  userMessageContainer: {
    justifyContent: "flex-end",
  },

  botMessageContainer: {
    justifyContent: "flex-start",
  },

  messageBubble: {
    maxWidth: wp("75%"),
    paddingHorizontal: wp("3.5%"),
    paddingVertical: hp("1.5%"),
    borderRadius: 12,
  },

  userBubble: {
    backgroundColor: COLORS.PRIMARY,
    borderBottomRightRadius: 0,
  },

  botBubble: {
    backgroundColor: COLORS.BOT_MESSAGE,
    borderBottomLeftRadius: 0,
  },

  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },

  userText: {
    color: "#FFFFFF",
  },

  botText: {
    color: COLORS.TEXT_DARK,
  },

  messageTime: {
    fontSize: 11,
    color: COLORS.TEXT_LIGHT,
    marginTop: 6,
  },

  botAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
    marginBottom: 8,
  },

  userAvatar: {
    marginLeft: 8,
    marginBottom: 8,
  },

  // Quick Replies
  quickRepliesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: hp("1%"),
    gap: 8,
  },

  quickReplyButton: {
    backgroundColor: COLORS.BOT_MESSAGE,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    paddingHorizontal: wp("3%"),
    paddingVertical: hp("1%"),
    borderRadius: 20,
    marginBottom: 6,
  },

  quickReplyText: {
    fontSize: 12,
    color: COLORS.PRIMARY,
    fontWeight: "500",
  },

  // Loading
  loadingContainer: {
    marginVertical: hp("1%"),
    flexDirection: "row",
    alignItems: "flex-end",
  },

  typingBubble: {
    backgroundColor: COLORS.BOT_MESSAGE,
    paddingHorizontal: wp("3.5%"),
    paddingVertical: hp("1.5%"),
    borderRadius: 12,
    borderBottomLeftRadius: 0,
    flexDirection: "row",
    gap: 4,
    justifyContent: "center",
    alignItems: "center",
  },

  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.TEXT_LIGHT,
  },

  // Input
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("1.5%"),
    backgroundColor: "#FFFFFF",
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },

  textInputContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: 24,
    paddingHorizontal: wp("4%"),
    justifyContent: "center",
    maxHeight: 120,
  },

  textInput: {
    fontSize: 14,
    color: COLORS.TEXT_DARK,
    paddingVertical: hp("1.2%"),
    textAlignVertical: "center",
  },

  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.PRIMARY,
    justifyContent: "center",
    alignItems: "center",
  },

  sendButtonDisabled: {
    backgroundColor: COLORS.SECONDARY,
  },
});

export default ChatAI;
