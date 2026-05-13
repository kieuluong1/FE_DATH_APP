import React, { memo, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/Ionicons";
import Color from "../../Color";
import api from "../../utils/Api";
import NameScreen from "../../NameScreen";
import { getUnreadCount, subscribeNotifications } from "../../utils/NotificationService";

// ─── helpers ────────────────────────────────────────────────────────────────
const toVND = (n: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

const cut = (text: string, max = 40) =>
    !text ? "" : text.length <= max ? text : text.substring(0, max).trim() + "…";

// ─── tiny star strip (random 4–5) ───────────────────────────────────────────
const Stars = () => {
    const n = Math.floor(Math.random() * 2) + 4;
    return (
        <View style={{ flexDirection: "row", gap: 2 }}>
            {Array.from({ length: 5 }).map((_, i) => (
                <Icon
                    key={i}
                    name="star"
                    size={12}
                    color={i < n ? "#FDBA12" : "#d1d5db"}
                />
            ))}
        </View>
    );
};

// ─── RoomCard (vertical – dùng ở main list) ─────────────────────────────────
const RoomCard = ({
    item,
    onPress,
}: {
    item: any;
    onPress: () => void;
}) => {
    const price = item.gia_khuyen_mai > 0 ? item.gia_khuyen_mai : item.gia_phong;
    return (
        <TouchableOpacity style={styles.cardV} onPress={onPress} activeOpacity={0.87}>
            <View style={styles.cardImgWrap}>
                <Image
                    source={{ uri: item.hinh_anh }}
                    style={styles.cardImg}
                    resizeMode="cover"
                />
                {item.gia_khuyen_mai > 0 && (
                    <View style={styles.saleBadge}>
                        <Text style={styles.saleBadgeText}>SALE</Text>
                    </View>
                )}
                <View style={styles.typeChip}>
                    <Text style={styles.typeChipText}>{item.ten_loai_phong}</Text>
                </View>
            </View>
            <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.ten_phong}
                </Text>
                <View style={styles.cardMeta}>
                    <Icon name="location-outline" size={13} color="#94a3b8" />
                    <Text style={styles.cardMetaText}>Tầng {item.vi_tri ?? "–"}</Text>
                    <View style={{ marginLeft: "auto" }}>
                        <Stars />
                    </View>
                </View>
                <View style={styles.priceRow}>
                    <Text style={styles.priceText}>{toVND(price)}</Text>
                    <Text style={styles.perNight}> / đêm</Text>
                </View>
                {item.gia_khuyen_mai > 0 && (
                    <Text style={styles.oldPrice}>{toVND(item.gia_phong)}</Text>
                )}
            </View>
        </TouchableOpacity>
    );
};

// ─── RoomCardH (horizontal – dùng trong sections) ───────────────────────────
const RoomCardH = ({
    item,
    onPress,
}: {
    item: any;
    onPress: () => void;
}) => {
    const price = item.gia_khuyen_mai > 0 ? item.gia_khuyen_mai : item.gia_phong;
    return (
        <TouchableOpacity style={styles.cardH} onPress={onPress} activeOpacity={0.87}>
            <Image
                source={{ uri: item.hinh_anh }}
                style={styles.cardHImg}
                resizeMode="cover"
            />
            <View style={styles.cardHBody}>
                <Text style={styles.cardHTitle} numberOfLines={1}>
                    {item.ten_phong}
                </Text>
                <Text style={styles.cardHType}>{item.ten_loai_phong}</Text>
                <Stars />
                <Text style={[styles.priceText, { fontSize: 14, marginTop: 6 }]}>
                    {toVND(price)}
                    <Text style={styles.perNight}>/đêm</Text>
                </Text>
            </View>
        </TouchableOpacity>
    );
};

// ─── Section Header ──────────────────────────────────────────────────────────
const SectionHeader = memo(({ title, icon, color }: { title: string; icon: string; color: string }) => (
    <View style={styles.sectionHeader}>
        <View style={[styles.sectionIcon, { backgroundColor: color + "22" }]}>
            <Icon name={icon} size={16} color={color} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
    </View>
));

// ─── Search Bar Component ──────────────────────────────────────────────────
const SearchBar = memo(({
    value,
    onChange,
    onClear,
    isSearching,
}: {
    value: string;
    onChange: (text: string) => void;
    onClear: () => void;
    isSearching: boolean;
}) => (
    <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
            <Icon name="search-outline" size={20} color="#94a3b8" style={{ marginRight: 8 }} />
            <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm tên phòng..."
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                returnKeyType="search"
                blurOnSubmit={false}
                autoCorrect={false}
                autoCapitalize="none"
            />
            {value.length > 0 && (
                <TouchableOpacity onPress={onClear}>
                    <Icon name="close-circle" size={18} color="#94a3b8" />
                </TouchableOpacity>
            )}
            {isSearching && (
                <ActivityIndicator size="small" color={Color.primary} style={{ marginLeft: 6 }} />
            )}
        </View>
    </View>
));

// ─── Search Results Component ────────────────────────────────────────────────
const SearchResults = memo(({
    results,
    isSearching,
    searchText,
    onItemPress,
}: {
    results: any[];
    isSearching: boolean;
    searchText: string;
    onItemPress: (id: number) => void;
}) => (
    <View style={styles.searchResultsWrap}>
        <Text style={styles.searchResultsLabel}>
            {isSearching
                ? "Đang tìm kiếm..."
                : results.length > 0
                ? `${results.length} kết quả cho "${searchText}"`
                : `Không tìm thấy phòng nào cho "${searchText}"`}
        </Text>
        {results.map((item) => (
            <TouchableOpacity
                key={item.id}
                style={styles.searchResultItem}
                onPress={() => onItemPress(item.id)}
                activeOpacity={0.85}
            >
                <Image
                    source={{ uri: item.hinh_anh }}
                    style={styles.searchResultImg}
                />
                <View style={styles.searchResultInfo}>
                    <Text style={styles.searchResultName} numberOfLines={1}>
                        {item.ten_phong}
                    </Text>
                    <Text style={styles.searchResultType}>{item.ten_loai_phong}</Text>
                    <Text style={styles.searchResultPrice}>
                        {toVND(item.gia_khuyen_mai > 0 ? item.gia_khuyen_mai : item.gia_phong)}
                        <Text style={{ color: "#94a3b8", fontSize: 12 }}>/đêm</Text>
                    </Text>
                </View>
                <Icon name="chevron-forward" size={18} color="#cbd5e1" />
            </TouchableOpacity>
        ))}
    </View>
));

// ─── ListHeader Component (tách riêng để tránh re-render TextInput) ─────────
const ListHeaderComponent = memo(({
    userName,
    unreadCount,
    searchText,
    searchResults,
    isSearching,
    dataBaiViet,
    phongNoiBat,
    phongDatNhieu,
    onSearchChange,
    onClearSearch,
    onNotificationPress,
    onBlogPress,
    onRoomPress,
    onDetailPress,
}: {
    userName: string;
    unreadCount: number;
    searchText: string;
    searchResults: any[];
    isSearching: boolean;
    dataBaiViet: any[];
    phongNoiBat: any[];
    phongDatNhieu: any[];
    onSearchChange: (text: string) => void;
    onClearSearch: () => void;
    onNotificationPress: () => void;
    onBlogPress: (id: number) => void;
    onRoomPress: (id: number) => void;
    onDetailPress: (id: number) => void;
}) => (
    <>
        {/* ── Hero Banner ──────────────────────── */}
        <View style={styles.hero}>
            <View style={styles.heroLeft}>
                <Text style={styles.heroGreet}>Xin chào, {userName || "bạn"} 👋</Text>
                <Text style={styles.heroTitle}>Khám phá homestay{"\n"}mơ ước của bạn</Text>
                <Text style={styles.heroSub}>Đặt nhanh · Giá tốt · Trải nghiệm tuyệt vời</Text>
            </View>
            <TouchableOpacity
                style={styles.notificationButton}
                onPress={onNotificationPress}
            >
                <Icon name="notifications" size={24} color="#fff" />
                {unreadCount > 0 && (
                    <View style={styles.badgeContainer}>
                        <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>

        {/* ── Search Bar ───────────────────────── */}
        <SearchBar
            value={searchText}
            onChange={onSearchChange}
            onClear={onClearSearch}
            isSearching={isSearching}
        />

        {/* ── Search Results ────────────────────── */}
        {searchText.length > 0 && (
            <SearchResults
                results={searchResults}
                isSearching={isSearching}
                searchText={searchText}
                onItemPress={onDetailPress}
            />
        )}

        {/* Ẩn toàn bộ section khi đang tìm kiếm */}
        {searchText.length === 0 && (
            <>
                {/* ── Bài viết ─────────────────────── */}
                {dataBaiViet.length > 0 && (
                    <View style={styles.sectionBlock}>
                        <SectionHeader title="Tin tức & Bài viết" icon="newspaper-outline" color="#2e86c1" />
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingLeft: 16, paddingRight: 8 }}
                        >
                            {dataBaiViet.map((v: any) => (
                                <TouchableOpacity
                                    key={v.id}
                                    style={styles.blogCard}
                                    onPress={() => onBlogPress(v.id)}
                                    activeOpacity={0.88}
                                >
                                    <Image source={{ uri: v.hinh_anh }} style={styles.blogImg} />
                                    <View style={styles.blogBody}>
                                        <Text style={styles.blogTitle} numberOfLines={2}>
                                            {v.ten_bai_viet}
                                        </Text>
                                        <Text style={styles.blogDesc} numberOfLines={2}>
                                            {cut(v.noi_dung, 60)}
                                        </Text>
                                        <View style={styles.blogMeta}>
                                            <Icon name="eye-outline" size={13} color={Color.tabBar} />
                                            <Text style={styles.blogMetaText}>{v.luot_xem ?? 0}</Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* ── Phòng nổi bật ────────────────── */}
                {phongNoiBat.length > 0 && (
                    <View style={styles.sectionBlock}>
                        <SectionHeader title="Phòng nổi bật 🔥" icon="flame-outline" color="#ef4444" />
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingLeft: 16, paddingRight: 8 }}
                        >
                            {phongNoiBat.map((item: any) => (
                                <RoomCardH
                                    key={item.id}
                                    item={item}
                                    onPress={() => onRoomPress(item.id)}
                                />
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* ── Phòng đặt nhiều ──────────────── */}
                {phongDatNhieu.length > 0 && (
                    <View style={styles.sectionBlock}>
                        <SectionHeader
                            title="Phòng đặt nhiều nhất ⭐"
                            icon="trophy-outline"
                            color="#f59e0b"
                        />
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingLeft: 16, paddingRight: 8 }}
                        >
                            {phongDatNhieu.map((item: any) => (
                                <RoomCardH
                                    key={item.id}
                                    item={item}
                                    onPress={() => onRoomPress(item.id)}
                                />
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* ── Phòng giá rẻ header ──────────── */}
                <View style={styles.sectionBlock}>
                    <SectionHeader title="Phòng giá rẻ 💚" icon="pricetag-outline" color="#10b981" />
                </View>
            </>
        )}
    </>
));

// ─── Main Component ──────────────────────────────────────────────────────────
const Home = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState("");
    const [unreadCount, setUnreadCount] = useState(0);

    const [phongNoiBat, setPhongNoiBat]     = useState<any[]>([]);
    const [phongDatNhieu, setPhongDatNhieu] = useState<any[]>([]);
    const [phongGiaRe, setPhongGiaRe]       = useState<any[]>([]);
    const [allPhongs, setAllPhongs]         = useState<any[]>([]);
    const [dataBaiViet, setDataBaiViet]     = useState<any[]>([]);

    // search
    const [searchText, setSearchText]       = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching]     = useState(false);

    // ── onChangeText: Chỉ set giá trị, không filter ──────────────────────────
    const handleSearchChange = (text: string) => {
        setSearchText(text);
    };

    // ── useEffect: Filter/search dữ liệu với debounce ────────────────────────
    useEffect(() => {
        const timer = setTimeout(() => {
            if (!searchText.trim()) {
                setSearchResults([]);
                setIsSearching(false);
                return;
            }
            setIsSearching(true);
            api.get("/tim-kiem-phong", { params: { q: searchText.trim() } })
                .then((res) => {
                    setSearchResults(res.data.data ?? []);
                })
                .catch(() => {
                    setSearchResults([]);
                })
                .finally(() => {
                    setIsSearching(false);
                });
        }, 400);

        return () => clearTimeout(timer);
    }, [searchText]);

    const clearSearch = () => {
        setSearchText("");
        setSearchResults([]);
        setIsSearching(false);
    };

    // ── fetch home data ──────────────────────────────────────────────────────
    const fetchData = async () => {
        try {
            const [homeRes, allPhongsRes] = await Promise.all([
                api.get("/data-home"),
                api.get("/all-phongs"),
            ]);

            setPhongNoiBat(homeRes.data.phong_noi_bat  ?? homeRes.data.data_phong ?? []);
            setPhongDatNhieu(homeRes.data.phong_dat_nhieu ?? []);
            setPhongGiaRe(homeRes.data.phong_gia_re     ?? []);
            setDataBaiViet(homeRes.data.data_bai_viet   ?? []);

            const allData = allPhongsRes.data?.data ?? allPhongsRes.data ?? [];
            setAllPhongs(allData);
        } catch (e) {
            console.warn("fetchData error", e);
        } finally {
            setLoading(false);
        }
    };

    // ── get user name ────────────────────────────────────────────────────────
    const fetchUser = async () => {
        try {
            const raw = await AsyncStorage.getItem("user");
            if (raw) {
                const u = JSON.parse(raw);
                setUserName(u.ho_ten?.split(" ").pop() ?? "bạn");
            }
        } catch (_) {}
    };

    useEffect(() => {
        fetchData();
        fetchUser();

        const unsubscribe = subscribeNotifications((notifications) => {
            const unread = notifications.filter(n => !n.is_read).length;
            setUnreadCount(unread);
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const goDetail = (id: number) =>
        navigation.navigate(NameScreen.DetailPhong, { id });

    if (loading) {
        return (
            <View style={styles.loadingWrap}>
                <ActivityIndicator size="large" color={Color.primary} />
                <Text style={{ color: "#94a3b8", marginTop: 12 }}>Đang tải dữ liệu...</Text>
            </View>
        );
    }

    // Show all phongs in main FlatList (thay thế phongGiaRe)
    const listData = searchText.length > 0 ? [] : allPhongs;

    return (
        <>
            <StatusBar barStyle="light-content" backgroundColor={Color.tabBar} />
            <FlatList
                style={styles.container}
                data={listData}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                    <RoomCard item={item} onPress={() => goDetail(item.id)} />
                )}
                ListHeaderComponent={
                    <ListHeaderComponent
                        userName={userName}
                        unreadCount={unreadCount}
                        searchText={searchText}
                        searchResults={searchResults}
                        isSearching={isSearching}
                        dataBaiViet={dataBaiViet}
                        phongNoiBat={phongNoiBat}
                        phongDatNhieu={phongDatNhieu}
                        onSearchChange={handleSearchChange}
                        onClearSearch={clearSearch}
                        onNotificationPress={() => navigation.navigate(NameScreen.Notifications)}
                        onBlogPress={(id) => navigation.navigate(NameScreen.DetailBaiViet, { id })}
                        onRoomPress={(id) => goDetail(id)}
                        onDetailPress={(id) => goDetail(id)}
                    />
                }
                contentContainerStyle={{ paddingBottom: 24 }}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    searchText.length === 0 && !loading ? (
                        <View style={styles.emptyWrap}>
                            <Icon name="bed-outline" size={48} color="#cbd5e1" />
                            <Text style={styles.emptyText}>Chưa có phòng nào</Text>
                        </View>
                    ) : null
                }
            />
        </>
    );
};

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f1f5f9" },

    loadingWrap: {
        flex: 1,
        backgroundColor: "#f1f5f9",
        alignItems: "center",
        justifyContent: "center",
    },

    // HERO
    hero: {
        backgroundColor: Color.tabBar,
        paddingTop: 52,
        paddingBottom: 30,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        overflow: "hidden",
    },
    heroGreet: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontWeight: "500" },
    heroTitle: {
        color: "#fff",
        fontSize: 24,
        fontWeight: "800",
        lineHeight: 30,
        marginTop: 4,
    },
    heroSub: { color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 6 },
    heroLeft: { flex: 1 },
    heroDecor: { opacity: 0.4 },
    notificationButton: {
        position: 'relative',
        padding: 8,
    },
    badgeContainer: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: '#ef4444',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
    },

    // SEARCH
    searchWrap: {
        paddingHorizontal: 16,
        marginTop: -20,
        marginBottom: 6,
    },
    searchBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 11,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: "#0f172a",
        paddingVertical: 0,
    },

    // SEARCH RESULTS
    searchResultsWrap: { paddingHorizontal: 16, marginTop: 10 },
    searchResultsLabel: {
        fontSize: 13,
        color: "#64748b",
        marginBottom: 10,
        fontWeight: "500",
    },
    searchResultItem: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 12,
        marginBottom: 10,
        padding: 10,
        gap: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    searchResultImg: {
        width: 68,
        height: 56,
        borderRadius: 10,
        backgroundColor: "#e2e8f0",
    },
    searchResultInfo: { flex: 1 },
    searchResultName: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
    searchResultType: { fontSize: 12, color: "#64748b", marginTop: 2 },
    searchResultPrice: { fontSize: 14, fontWeight: "700", color: Color.danger, marginTop: 4 },

    // SECTION
    sectionBlock: { marginBottom: 4 },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 12,
        gap: 8,
    },
    sectionIcon: {
        width: 30,
        height: 30,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
    },
    sectionTitle: { fontSize: 18, fontWeight: "800", color: "#0f172a" },

    // BLOG CARD
    blogCard: {
        width: 240,
        backgroundColor: "#fff",
        borderRadius: 14,
        marginRight: 12,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 3,
    },
    blogImg: { width: "100%", height: 130, backgroundColor: "#e2e8f0" },
    blogBody: { padding: 10 },
    blogTitle: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
    blogDesc: {
        fontSize: 12,
        color: "#64748b",
        lineHeight: 17,
        marginTop: 4,
        fontStyle: "italic",
    },
    blogMeta: { flexDirection: "row", alignItems: "center", marginTop: 6, gap: 4 },
    blogMetaText: { color: "#94a3b8", fontSize: 12 },

    // ROOM CARD H (horizontal scroll)
    cardH: {
        width: 180,
        backgroundColor: "#fff",
        borderRadius: 14,
        marginRight: 12,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 3,
    },
    cardHImg: { width: "100%", height: 120, backgroundColor: "#e2e8f0" },
    cardHBody: { padding: 10 },
    cardHTitle: { fontSize: 13, fontWeight: "700", color: "#0f172a", marginBottom: 3 },
    cardHType: { fontSize: 11, color: "#64748b", marginBottom: 5 },

    // ROOM CARD V (vertical FlatList)
    cardV: {
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginVertical: 8,
        borderRadius: 16,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    cardImgWrap: { height: 180, position: "relative" },
    cardImg: { width: "100%", height: "100%", backgroundColor: "#e2e8f0" },
    saleBadge: {
        position: "absolute",
        top: 10,
        right: 10,
        backgroundColor: Color.danger,
        borderRadius: 6,
        paddingVertical: 3,
        paddingHorizontal: 8,
    },
    saleBadgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
    typeChip: {
        position: "absolute",
        bottom: 10,
        left: 10,
        backgroundColor: "rgba(0,0,0,0.5)",
        borderRadius: 20,
        paddingVertical: 4,
        paddingHorizontal: 10,
    },
    typeChipText: { color: "#fff", fontSize: 11, fontWeight: "700" },
    cardBody: { padding: 14 },
    cardTitle: { fontSize: 16, fontWeight: "700", color: "#0f172a" },
    cardMeta: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 6,
        gap: 4,
    },
    cardMetaText: { fontSize: 13, color: "#94a3b8" },
    priceRow: { flexDirection: "row", alignItems: "flex-end", marginTop: 8 },
    priceText: { fontSize: 18, fontWeight: "800", color: Color.danger },
    perNight: { fontSize: 12, color: "#94a3b8", fontWeight: "500" },
    oldPrice: {
        marginTop: 2,
        fontSize: 13,
        color: "#94a3b8",
        textDecorationLine: "line-through",
    },

    emptyWrap: { alignItems: "center", paddingVertical: 40 },
    emptyText: { marginTop: 10, color: "#94a3b8", fontSize: 15 },
});

export default Home;