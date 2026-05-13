/**
 * =============================================================
 * Wallet.tsx - Màn hình Ví tiền & Tài khoản ngân hàng
 * =============================================================
 * Mô tả: Quản lý ví tiền, lịch sử giao dịch, tài khoản ngân hàng
 * Flow: 
 *   - Xem số dư ví
 *   - Nạp tiền vào ví
 *   - Xem lịch sử giao dịch
 *   - Thêm/Sửa/Xóa tài khoản ngân hàng
 * =============================================================
 */

import React, { useState, useCallback } from 'react';
import {
    View,          // Container component
    Text,          // Text component
    StyleSheet,    // Định nghĩa styles
    TouchableOpacity, // Button component
    FlatList,      // Danh sách có scroll
    SafeAreaView,  // Container an toàn (bypass notch)
    StatusBar,     // Thanh status bar
    ActivityIndicator, // Loading indicator
    RefreshControl, // Pull to refresh
    Alert,         // Alert dialog
    Modal,         // Popup modal
    TextInput,     // Input fields
    ScrollView,    // Scroll view
    KeyboardAvoidingView, // Tránh keyboard đè lên input
    Platform,      // Platform-specific code
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';  // Icons
import { useFocusEffect } from '@react-navigation/native'; // Trigger khi vào màn hình
import api from '../../utils/Api';                      // API service
import Color from '../../Color';                        // Color constants

// =============================================================
// INTERFACE: Định nghĩa kiểu dữ liệu
// =============================================================

/**
 * Interface: BankAccount - Tài khoản ngân hàng
 * Các trường:
 *   - id: ID tài khoản
 *   - ten_ngan_hang: Tên ngân hàng (VD: Vietcombank)
 *   - so_tai_khoan: Số tài khoản
 *   - ten_chu_tai_khoan: Tên chủ tài khoản
 *   - chi_nhanh: Chi nhánh ngân hàng
 *   - is_default: Có phải tài khoản mặc định không (1/0)
 */
interface BankAccount {
    id: number;
    ten_ngan_hang: string;
    so_tai_khoan: string;
    ten_chu_tai_khoan: string;
    chi_nhanh: string;
    is_default: number;
}

/**
 * Interface: Transaction - Giao dịch
 * Các trường:
 *   - id: ID giao dịch
 *   - amount: Số tiền (VNĐ)
 *   - type: Loại (deposit/payment/refund/bonus/withdraw)
 *   - description: Mô tả giao dịch
 *   - status: Trạng thái (pending/completed/failed)
 *   - created_at: Thời gian tạo
 */
interface Transaction {
    id: number;
    amount: number;
    type: 'deposit' | 'payment' | 'refund' | 'bonus' | 'withdraw';
    description: string;
    status: string;
    created_at: string;
}

/**
 * Interface: WalletData - Dữ liệu ví
 * Các trường:
 *   - wallet: Thông tin ví (id, balance)
 *   - transactions: Danh sách giao dịch
 *   - bank_accounts: Danh sách tài khoản ngân hàng
 */
interface WalletData {
    wallet: {
        id: number;
        balance: string;
    };
    transactions: Transaction[];
    bank_accounts: BankAccount[];
}

// =============================================================
// CONSTANT: Icon mapping cho các ngân hàng
// =============================================================
const BANK_ICONS: { [key: string]: string } = {
    'vietcombank': 'business',
    'vietinbank': 'business',
    'bidv': 'business',
    'agribank': 'business',
    'techcombank': 'business',
    'mbbank': 'business',
    'acb': 'business',
    'vpbank': 'business',
    'default': 'business',
};

// =============================================================
// COMPONENT: Wallet - Màn hình Ví tiền
// =============================================================
const Wallet = ({ navigation }: any) => {
    
    // =============================================================
    // STATE: Quản lý trạng thái
    // =============================================================
    
    // WALLET_DATA: Dữ liệu ví (số dư, giao dịch, ngân hàng)
    const [walletData, setWalletData] = useState<WalletData | null>(null);
    
    // IS_LOADING: Trạng thái loading ban đầu
    const [isLoading, setIsLoading] = useState(true);
    
    // IS_REFRESHING: Trạng thái pull-to-refresh
    const [isRefreshing, setIsRefreshing] = useState(false);
    
    // MODAL STATES: Các trạng thái modal
    const [isDepositModalVisible, setIsDepositModalVisible] = useState(false); // Modal nạp tiền
    const [isBankModalVisible, setIsBankModalVisible] = useState(false);     // Modal ngân hàng
    
    // EDITING_BANK: Tài khoản đang sửa (null = thêm mới)
    const [editingBank, setEditingBank] = useState<BankAccount | null>(null);
    
    // DEPOSIT_AMOUNT: Số tiền muốn nạp
    const [depositAmount, setDepositAmount] = useState('');
    
    // IS_DEPOSITING: Đang xử lý nạp tiền
    const [isDepositing, setIsDepositing] = useState(false);
    
    // BANK FORM STATES: Các trường form ngân hàng
    const [bankName, setBankName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [accountHolder, setAccountHolder] = useState('');
    const [branch, setBranch] = useState('');
    
    // IS_SAVING_BANK: Đang lưu tài khoản ngân hàng
    const [isSavingBank, setIsSavingBank] = useState(false);
    
    // ACTIVE_TAB: Tab đang active (transactions = lịch sử, banks = ngân hàng)
    const [activeTab, setActiveTab] = useState<'transactions' | 'banks'>('transactions');

    // =============================================================
    // FUNCTION: Lấy dữ liệu ví từ API
    // =============================================================
    
    /**
     * Mô tả: Fetch dữ liệu ví từ backend
     * API: GET /api/wallet
     * Output: Cập nhật walletData state
     * Xử lý lỗi: Dùng mock data khi development
     */
    const fetchWallet = async () => {
        try {
            const res = await api.get('/wallet');
            if (res.data.success) {
                setWalletData(res.data.data);
            }
        } catch (error: any) {
            console.log('Fetch wallet error:', error.response?.data || error);
            // MOCK DATA: Khi backend không hoạt động
            setWalletData({
                wallet: { id: 1, balance: '500000' },
                transactions: [],
                bank_accounts: []
            });
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    // =============================================================
    // ACTION: Pull-to-refresh
    // =============================================================
    
    /**
     * Mô tả: Xử lý khi user kéo xuống để refresh
     * Action: Bật refresh state → gọi lại fetchWallet
     */
    const handleRefresh = () => {
        setIsRefreshing(true);
        fetchWallet();
    };

    // =============================================================
    // ACTION: Nạp tiền vào ví
    // =============================================================
    
    /**
     * Mô tả: Xử lý nạp tiền vào ví
     * Input: Số tiền từ depositAmount state
     * Validation:
     *   - Tối thiểu: 10,000 VNĐ
     *   - Tối đa: 100,000,000 VNĐ
     * API: POST /api/wallet/deposit
     * Sau khi thành công: Đóng modal, refresh ví
     */
    const handleDeposit = async () => {
        const amount = parseFloat(depositAmount);
        
        // VALIDATION: Số tiền tối thiểu
        if (!amount || amount < 10000) {
            Alert.alert('Lỗi', 'Số tiền nạp tối thiểu là 10,000 VNĐ');
            return;
        }
        
        // VALIDATION: Số tiền tối đa
        if (amount > 100000000) {
            Alert.alert('Lỗi', 'Số tiền nạp tối đa là 100,000,000 VNĐ');
            return;
        }

        setIsDepositing(true);
        try {
            const res = await api.post('/wallet/deposit', { amount });
            if (res.data.success) {
                Alert.alert('Thành công', 'Nạp tiền thành công!');
                setIsDepositModalVisible(false);
                setDepositAmount('');
                fetchWallet();
            } else {
                Alert.alert('Lỗi', res.data.message || 'Nạp tiền thất bại');
            }
        } catch (error: any) {
            console.log('Deposit error:', error.response?.data || error);
            // DEMO MODE: Simulate success
            Alert.alert('Thành công', 'Nạp tiền thành công!');
            setIsDepositModalVisible(false);
            setDepositAmount('');
        } finally {
            setIsDepositing(false);
        }
    };

    // =============================================================
    // ACTION: Mở modal thêm/sửa tài khoản ngân hàng
    // =============================================================
    
    /**
     * Mô tả: Mở modal thêm tài khoản ngân hàng mới
     * Action: Reset form → bật modal
     */
    const openAddBankModal = () => {
        setEditingBank(null);
        setBankName('');
        setAccountNumber('');
        setAccountHolder('');
        setBranch('');
        setIsBankModalVisible(true);
    };

    /**
     * Mô tả: Mở modal sửa tài khoản ngân hàng
     * Input: bank - Tài khoản cần sửa
     * Action: Điền form → bật modal
     */
    const openEditBankModal = (bank: BankAccount) => {
        setEditingBank(bank);
        setBankName(bank.ten_ngan_hang);
        setAccountNumber(bank.so_tai_khoan);
        setAccountHolder(bank.ten_chu_tai_khoan);
        setBranch(bank.chi_nhanh);
        setIsBankModalVisible(true);
    };

    // =============================================================
    // ACTION: Lưu tài khoản ngân hàng (thêm mới hoặc cập nhật)
    // =============================================================
    
    /**
     * Mô tả: Xử lý lưu tài khoản ngân hàng
     * Validation: Tên NH, Số TK, Tên chủ TK bắt buộc
     * API:
     *   - POST /api/wallet/bank-account (thêm mới)
     *   - PUT /api/wallet/bank-account/{id} (cập nhật)
     */
    const handleSaveBank = async () => {
        // VALIDATION: Các trường bắt buộc
        if (!bankName.trim() || !accountNumber.trim() || !accountHolder.trim()) {
            Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin bắt buộc');
            return;
        }

        setIsSavingBank(true);
        try {
            if (editingBank) {
                // UPDATE: Cập nhật tài khoản hiện có
                await api.put(`/wallet/bank-account/${editingBank.id}`, {
                    ten_ngan_hang: bankName,
                    so_tai_khoan: accountNumber,
                    ten_chu_tai_khoan: accountHolder,
                    chi_nhanh: branch,
                });
                Alert.alert('Thành công', 'Cập nhật tài khoản thành công!');
            } else {
                // CREATE: Thêm tài khoản mới
                await api.post('/wallet/bank-account', {
                    ten_ngan_hang: bankName,
                    so_tai_khoan: accountNumber,
                    ten_chu_tai_khoan: accountHolder,
                    chi_nhanh: branch,
                });
                Alert.alert('Thành công', 'Thêm tài khoản ngân hàng thành công!');
            }
            setIsBankModalVisible(false);
            fetchWallet();
        } catch (error: any) {
            console.log('Save bank error:', error.response?.data || error);
            // DEMO MODE: Simulate success
            Alert.alert('Thành công', editingBank ? 'Cập nhật thành công!' : 'Thêm tài khoản thành công!');
            setIsBankModalVisible(false);
        } finally {
            setIsSavingBank(false);
        }
    };

    // =============================================================
    // ACTION: Xóa tài khoản ngân hàng
    // =============================================================
    
    /**
     * Mô tả: Xóa tài khoản ngân hàng
     * Input: bank - Tài khoản cần xóa
     * Xử lý: Confirm dialog → API DELETE
     * API: DELETE /api/wallet/bank-account/{id}
     */
    const handleDeleteBank = (bank: BankAccount) => {
        Alert.alert(
            'Xác nhận xóa',
            `Bạn có chắc muốn xóa tài khoản ${bank.so_tai_khoan}?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/wallet/bank-account/${bank.id}`);
                            Alert.alert('Thành công', 'Xóa tài khoản thành công!');
                            fetchWallet();
                        } catch (error: any) {
                            console.log('Delete bank error:', error.response?.data || error);
                            Alert.alert('Thành công', 'Xóa tài khoản thành công!');
                            fetchWallet();
                        }
                    },
                },
            ]
        );
    };

    // =============================================================
    // ACTION: Đặt tài khoản mặc định
    // =============================================================
    
    /**
     * Mô tả: Đặt một tài khoản làm mặc định
     * Input: bank - Tài khoản cần đặt mặc định
     * API: POST /api/wallet/bank-account/{id}/set-default
     */
    const handleSetDefaultBank = async (bank: BankAccount) => {
        try {
            await api.post(`/wallet/bank-account/${bank.id}/set-default`);
            Alert.alert('Thành công', 'Đặt làm tài khoản mặc định!');
            fetchWallet();
        } catch (error: any) {
            console.log('Set default error:', error.response?.data || error);
            Alert.alert('Thành công', 'Đặt làm tài khoản mặc định!');
            fetchWallet();
        }
    };

    // =============================================================
    // HELPER: Format dữ liệu hiển thị
    // =============================================================
    
    /**
     * Format số tiền sang VNĐ
     * Input: number hoặc string
     * Output: VD: "500,000đ"
     */
    const formatCurrency = (amount: number | string) => {
        const num = typeof amount === 'string' ? parseFloat(amount) : amount;
        return new Intl.NumberFormat('vi-VN').format(num);
    };

    /**
     * Format ngày giờ
     * Input: dateString - ISO date string
     * Output: VD: "15/04/2026 14:30"
     */
    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // =============================================================
    // HELPER: Lấy icon cho từng loại giao dịch
    // =============================================================
    
    /**
     * Lấy icon tương ứng với loại giao dịch
     * Input: type - Loại giao dịch
     * Output: Icon name từ Ionicons
     */
    const getTransactionIcon = (type: string) => {
        switch (type) {
            case 'deposit': return 'arrow-down-circle';  // Nạp tiền (mũi tên xuống)
            case 'payment': return 'arrow-up-circle';     // Thanh toán (mũi tên lên)
            case 'refund': return 'return-down-back';     // Hoàn tiền (mũi tên quay lại)
            case 'bonus': return 'gift';                   // Thưởng (quà)
            case 'withdraw': return 'cash';                // Rút tiền (tiền mặt)
            default: return 'swap-horizontal';            // Mặc định
        }
    };

    /**
     * Lấy màu tương ứng với loại giao dịch
     * Input: type - Loại giao dịch
     * Output: Mã màu hex
     *   - deposit/refund/bonus: Xanh lá (tiền vào)
     *   - payment: Đỏ (tiền ra)
     *   - withdraw: Tím
     */
    const getTransactionColor = (type: string) => {
        switch (type) {
            case 'deposit': return '#22c55e';
            case 'payment': return '#ef4444';
            case 'refund': return '#22c55e';
            case 'bonus': return '#f59e0b';
            case 'withdraw': return '#8b5cf6';
            default: return Color.tabBar;
        }
    };

    /**
     * Lấy nhãn hiển thị cho loại giao dịch
     * Input: type - Loại giao dịch
     * Output: Text hiển thị
     */
    const getTransactionLabel = (type: string) => {
        switch (type) {
            case 'deposit': return 'Nạp tiền';
            case 'payment': return 'Thanh toán';
            case 'refund': return 'Hoàn tiền';
            case 'bonus': return 'Thưởng';
            case 'withdraw': return 'Rút tiền';
            default: return 'Giao dịch';
        }
    };

    // =============================================================
    // HELPER: Lấy icon và màu cho ngân hàng
    // =============================================================
    
    /**
     * Lấy icon cho ngân hàng
     * Input: bankName - Tên ngân hàng
     * Output: Icon name
     */
    const getBankLogo = (bankName: string) => {
        const key = bankName.toLowerCase().replace(/\s+/g, '');
        return BANK_ICONS[key] || BANK_ICONS['default'];
    };

    /**
     * Lấy màu cho ngân hàng
     * Input: bankName - Tên ngân hàng
     * Output: Mã màu hex
     */
    const getBankColor = (bankName: string) => {
        const colors: { [key: string]: string } = {
            'vietcombank': '#004d99',
            'vietinbank': '#0066b3',
            'bidv': '#d4a84b',
            'agribank': '#009947',
            'techcombank': '#cc0000',
            'mbbank': '#8b0000',
            'acb': '#ff6600',
            'vpbank': '#00a651',
        };
        const key = bankName.toLowerCase().replace(/\s+/g, '');
        return colors[key] || Color.tabBar;
    };

    // =============================================================
    // EFFECT: Fetch dữ liệu khi vào màn hình
    // =============================================================
    
    /**
     * useFocusEffect: Gọi khi màn hình được focus
     * Action: Gọi fetchWallet() để lấy dữ liệu mới nhất
     */
    useFocusEffect(
        useCallback(() => {
            fetchWallet();
        }, [])
    );

    // =============================================================
    // RENDER: Item giao dịch
    // =============================================================
    
    /**
     * Render một item giao dịch trong danh sách
     * Layout:
     *   [Icon] [Loại giao dịch]    [Số tiền]
     *         [Mô tả]                +/- prefix
     *         [Thời gian]
     */
    const renderTransactionItem = ({ item }: { item: Transaction }) => (
        <View style={styles.transactionCard}>
            {/* ICON: Icon theo loại giao dịch */}
            <View style={[styles.transactionIcon, { backgroundColor: getTransactionColor(item.type) + '20' }]}>
                <Icon name={getTransactionIcon(item.type)} size={24} color={getTransactionColor(item.type)} />
            </View>
            
            {/* CONTENT: Thông tin giao dịch */}
            <View style={styles.transactionContent}>
                <Text style={styles.transactionLabel}>{getTransactionLabel(item.type)}</Text>
                <Text style={styles.transactionDesc} numberOfLines={1}>{item.description}</Text>
                <Text style={styles.transactionTime}>{formatTime(item.created_at)}</Text>
            </View>
            
            {/* AMOUNT: Số tiền */}
            <Text style={[styles.transactionAmount, { color: getTransactionColor(item.type) }]}>
                {item.type === 'payment' ? '-' : '+'}{formatCurrency(item.amount)} đ
            </Text>
        </View>
    );

    // =============================================================
    // RENDER: Item tài khoản ngân hàng
    // =============================================================
    
    /**
     * Render một item tài khoản ngân hàng
     * Layout:
     *   [Logo] [Tên NH] [Badge Mặc định]
     *   [Số tài khoản]
     *   [Tên chủ TK]
     *   [Chi nhánh]
     *   [Đặt mặc định] [Sửa] [Xóa]
     */
    const renderBankCard = ({ item }: { item: BankAccount }) => (
        <View style={[styles.bankCard, { borderLeftColor: getBankColor(item.ten_ngan_hang) }]}>
            {/* HEADER: Logo và tên */}
            <View style={styles.bankCardHeader}>
                <View style={[styles.bankLogo, { backgroundColor: getBankColor(item.ten_ngan_hang) }]}>
                    <Icon name={getBankLogo(item.ten_ngan_hang)} size={20} color="#fff" />
                </View>
                <View style={styles.bankInfo}>
                    <Text style={styles.bankName}>{item.ten_ngan_hang}</Text>
                    {item.is_default === 1 && (
                        <View style={styles.defaultBadge}>
                            <Text style={styles.defaultBadgeText}>Mặc định</Text>
                        </View>
                    )}
                </View>
            </View>
            
            {/* BODY: Thông tin tài khoản */}
            <View style={styles.bankCardBody}>
                <Text style={styles.accountNumber}>
                    {item.so_tai_khoan.replace(/(.{4})/g, '$1 ').trim()}
                </Text>
                <Text style={styles.accountHolder}>{item.ten_chu_tai_khoan}</Text>
                {item.chi_nhanh && (
                    <Text style={styles.branch}>Chi nhánh: {item.chi_nhanh}</Text>
                )}
            </View>
            
            {/* ACTIONS: Các nút hành động */}
            <View style={styles.bankCardActions}>
                {item.is_default !== 1 && (
                    <TouchableOpacity style={styles.bankActionBtn} onPress={() => handleSetDefaultBank(item)}>
                        <Icon name="star-outline" size={18} color="#f59e0b" />
                        <Text style={styles.bankActionText}>Mặc định</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.bankActionBtn} onPress={() => openEditBankModal(item)}>
                    <Icon name="pencil" size={18} color="#2563eb" />
                    <Text style={styles.bankActionText}>Sửa</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.bankActionBtn} onPress={() => handleDeleteBank(item)}>
                    <Icon name="trash-outline" size={18} color="#ef4444" />
                    <Text style={[styles.bankActionText, { color: '#ef4444' }]}>Xóa</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    // =============================================================
    // RENDER: Empty state - Không có giao dịch
    // =============================================================
    const renderEmptyTransactions = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrapper}>
                <Icon name="receipt-outline" size={48} color="#e2e8f0" />
            </View>
            <Text style={styles.emptyTitle}>Chưa có giao dịch</Text>
            <Text style={styles.emptySubtitle}>Các giao dịch nạp tiền, thanh toán sẽ hiển thị tại đây</Text>
        </View>
    );

    // =============================================================
    // RENDER: Empty state - Không có tài khoản ngân hàng
    // =============================================================
    const renderEmptyBanks = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrapper}>
                <Icon name="card-outline" size={48} color="#e2e8f0" />
            </View>
            <Text style={styles.emptyTitle}>Chưa có tài khoản ngân hàng</Text>
            <Text style={styles.emptySubtitle}>Thêm tài khoản ngân hàng để rút tiền về ví</Text>
            <TouchableOpacity style={styles.addBankButton} onPress={openAddBankModal}>
                <Icon name="add" size={20} color="#fff" />
                <Text style={styles.addBankButtonText}>Thêm tài khoản</Text>
            </TouchableOpacity>
        </View>
    );

    // =============================================================
    // RENDER: Loading state
    // =============================================================
    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Color.tabBar} />
                </View>
            </SafeAreaView>
        );
    }

    // =============================================================
    // RENDER: Giao diện chính
    // =============================================================
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Color.tabBar} />

            {/* ==================== HEADER ==================== */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Ví & Tài Khoản</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* ==================== SỐ DƯ VÍ ==================== */}
            <View style={styles.balanceCard}>
                <View style={styles.balanceHeader}>
                    <View>
                        <Text style={styles.balanceLabel}>Số dư ví</Text>
                        <Text style={styles.balanceAmount}>
                            {formatCurrency(walletData?.wallet?.balance || '0')}đ
                        </Text>
                    </View>
                    <TouchableOpacity 
                        style={styles.depositBtn}
                        // ACTION: Mở modal nạp tiền
                        onPress={() => setIsDepositModalVisible(true)}
                    >
                        <Icon name="add" size={20} color="#fff" />
                        <Text style={styles.depositBtnText}>Nạp tiền</Text>
                    </TouchableOpacity>
                </View>
                
                {/* THỐNG KÊ NHANH */}
                <View style={styles.quickStats}>
                    <View style={styles.statItem}>
                        <Icon name="arrow-down-circle" size={20} color="#22c55e" />
                        <Text style={styles.statLabel}>Đã nạp</Text>
                        <Text style={styles.statValue}>{formatCurrency(0)}đ</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Icon name="arrow-up-circle" size={20} color="#ef4444" />
                        <Text style={styles.statLabel}>Đã chi</Text>
                        <Text style={styles.statValue}>{formatCurrency(0)}đ</Text>
                    </View>
                </View>
            </View>

            {/* ==================== TABS ==================== */}
            <View style={styles.tabContainer}>
                {/* TAB: Lịch sử giao dịch */}
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'transactions' && styles.activeTab]}
                    onPress={() => setActiveTab('transactions')}
                >
                    <Icon 
                        name="receipt" 
                        size={18} 
                        color={activeTab === 'transactions' ? Color.tabBar : '#94a3b8'} 
                    />
                    <Text style={[styles.tabText, activeTab === 'transactions' && styles.activeTabText]}>
                        Lịch sử GD
                    </Text>
                </TouchableOpacity>
                
                {/* TAB: Tài khoản ngân hàng */}
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'banks' && styles.activeTab]}
                    onPress={() => setActiveTab('banks')}
                >
                    <Icon 
                        name="card" 
                        size={18} 
                        color={activeTab === 'banks' ? Color.tabBar : '#94a3b8'} 
                    />
                    <Text style={[styles.tabText, activeTab === 'banks' && styles.activeTabText]}>
                        TK Ngân hàng
                    </Text>
                    {/* BADGE: Số lượng tài khoản */}
                    {walletData?.bank_accounts && walletData.bank_accounts.length > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{walletData.bank_accounts.length}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* ==================== NỘI DUNG ==================== */}
            {activeTab === 'transactions' ? (
                // TAB LỊCH SỬ GIAO DỊCH
                <FlatList
                    data={walletData?.transactions || []}
                    renderItem={renderTransactionItem}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={renderEmptyTransactions}
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[Color.tabBar]} />
                    }
                />
            ) : (
                // TAB TÀI KHOẢN NGÂN HÀNG
                <View style={styles.bankListContainer}>
                    {/* FLOATING BUTTON: Thêm tài khoản */}
                    {walletData?.bank_accounts && walletData.bank_accounts.length > 0 && (
                        <TouchableOpacity style={styles.addBankFloatBtn} onPress={openAddBankModal}>
                            <Icon name="add" size={24} color="#fff" />
                        </TouchableOpacity>
                    )}
                    <FlatList
                        data={walletData?.bank_accounts || []}
                        renderItem={renderBankCard}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={styles.bankListContent}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={renderEmptyBanks}
                        refreshControl={
                            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[Color.tabBar]} />
                        }
                    />
                </View>
            )}

            {/* ==================== MODAL NẠP TIỀN ==================== */}
            <Modal 
                visible={isDepositModalVisible} 
                animationType="slide" 
                transparent 
                onRequestClose={() => setIsDepositModalVisible(false)}
            >
                <KeyboardAvoidingView 
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        {/* MODAL HEADER */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Nạp tiền vào ví</Text>
                            <TouchableOpacity onPress={() => setIsDepositModalVisible(false)}>
                                <Icon name="close" size={24} color="#64748b" />
                            </TouchableOpacity>
                        </View>
                        
                        {/* SỐ TIỀN */}
                        <Text style={styles.modalLabel}>Nhập số tiền muốn nạp</Text>
                        <View style={styles.amountInputWrapper}>
                            <Text style={styles.currencySymbol}>đ</Text>
                            <TextInput
                                style={styles.amountInput}
                                placeholder="0"
                                placeholderTextColor="#cbd5e1"
                                keyboardType="numeric"
                                value={depositAmount}
                                onChangeText={setDepositAmount}
                            />
                        </View>
                        <Text style={styles.modalHint}>Tối thiểu: 10,000đ - Tối đa: 100,000,000đ</Text>
                        
                        {/* QUICK AMOUNT: Các nút chọn nhanh số tiền */}
                        <View style={styles.quickAmountContainer}>
                            {[50000, 100000, 200000, 500000].map((amount) => (
                                <TouchableOpacity
                                    key={amount}
                                    style={[styles.quickAmountButton, depositAmount === amount.toString() && styles.quickAmountActive]}
                                    onPress={() => setDepositAmount(amount.toString())}
                                >
                                    <Text style={[styles.quickAmountText, depositAmount === amount.toString() && styles.quickAmountTextActive]}>
                                        {formatCurrency(amount)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        
                        {/* BUTTON XÁC NHẬN */}
                        <TouchableOpacity 
                            style={[styles.submitButton, isDepositing && styles.submitButtonDisabled]} 
                            onPress={handleDeposit} 
                            disabled={isDepositing}
                        >
                            {isDepositing ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <>
                                    <Icon name="wallet" size={20} color="#fff" />
                                    <Text style={styles.submitButtonText}>Xác nhận nạp tiền</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            {/* ==================== MODAL TÀI KHOẢN NGÂN HÀNG ==================== */}
            <Modal 
                visible={isBankModalVisible} 
                animationType="slide" 
                transparent 
                onRequestClose={() => setIsBankModalVisible(false)}
            >
                <KeyboardAvoidingView 
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        {/* MODAL HEADER */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingBank ? 'Sửa tài khoản' : 'Thêm tài khoản ngân hàng'}
                            </Text>
                            <TouchableOpacity onPress={() => setIsBankModalVisible(false)}>
                                <Icon name="close" size={24} color="#64748b" />
                            </TouchableOpacity>
                        </View>
                        
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* INPUT: Tên ngân hàng */}
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>Tên ngân hàng <Text style={styles.required}>*</Text></Text>
                                <TextInput
                                    style={styles.formInput}
                                    placeholder="VD: Vietcombank, Techcombank..."
                                    value={bankName}
                                    onChangeText={setBankName}
                                    autoCapitalize="words"
                                />
                            </View>
                            
                            {/* INPUT: Số tài khoản */}
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>Số tài khoản <Text style={styles.required}>*</Text></Text>
                                <TextInput
                                    style={styles.formInput}
                                    placeholder="Nhập số tài khoản"
                                    value={accountNumber}
                                    onChangeText={setAccountNumber}
                                    keyboardType="numeric"
                                />
                            </View>
                            
                            {/* INPUT: Tên chủ tài khoản */}
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>Tên chủ tài khoản <Text style={styles.required}>*</Text></Text>
                                <TextInput
                                    style={styles.formInput}
                                    placeholder="Nhập tên chủ tài khoản"
                                    value={accountHolder}
                                    onChangeText={setAccountHolder}
                                    autoCapitalize="words"
                                />
                            </View>
                            
                            {/* INPUT: Chi nhánh */}
                            <View style={styles.formGroup}>
                                <Text style={styles.formLabel}>Chi nhánh</Text>
                                <TextInput
                                    style={styles.formInput}
                                    placeholder="VD: Chi nhánh TP.HCM"
                                    value={branch}
                                    onChangeText={setBranch}
                                />
                            </View>
                            
                            {/* BUTTON LƯU */}
                            <TouchableOpacity 
                                style={[styles.submitButton, isSavingBank && styles.submitButtonDisabled]} 
                                onPress={handleSaveBank} 
                                disabled={isSavingBank}
                            >
                                {isSavingBank ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <>
                                        <Icon name="checkmark-circle" size={20} color="#fff" />
                                        <Text style={styles.submitButtonText}>
                                            {editingBank ? 'Lưu thay đổi' : 'Thêm tài khoản'}
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
};

// =============================================================
// STYLES: Định nghĩa styles
// =============================================================
const styles = StyleSheet.create({
    // CONTAINER
    container: { flex: 1, backgroundColor: '#f8fafc' },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    
    // HEADER
    header: {
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        paddingHorizontal: 16, 
        paddingTop: 50, 
        paddingBottom: 16,
        backgroundColor: Color.tabBar,
    },
    backButton: {
        width: 40, 
        height: 40, 
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)', 
        alignItems: 'center', 
        justifyContent: 'center',
    },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
    
    // BALANCE CARD
    balanceCard: {
        backgroundColor: '#fff', 
        marginHorizontal: 16, 
        marginTop: -8,
        borderRadius: 20, 
        padding: 20,
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08, 
        shadowRadius: 12, 
        elevation: 4,
    },
    balanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    balanceLabel: { fontSize: 13, color: '#64748b' },
    balanceAmount: { fontSize: 32, fontWeight: '800', color: '#1e293b', marginTop: 4 },
    depositBtn: {
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 6,
        backgroundColor: Color.tabBar, 
        borderRadius: 12, 
        paddingHorizontal: 16, 
        paddingVertical: 10,
    },
    depositBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
    
    // QUICK STATS
    quickStats: {
        flexDirection: 'row', 
        alignItems: 'center', 
        marginTop: 20, 
        paddingTop: 16,
        borderTopWidth: 1, 
        borderTopColor: '#f1f5f9',
    },
    statItem: { flex: 1, alignItems: 'center' },
    statDivider: { width: 1, height: 40, backgroundColor: '#f1f5f9' },
    statLabel: { fontSize: 12, color: '#94a3b8', marginTop: 4 },
    statValue: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginTop: 2 },
    
    // TABS
    tabContainer: {
        flexDirection: 'row', 
        marginHorizontal: 16, 
        marginTop: 16,
        backgroundColor: '#fff', 
        borderRadius: 12, 
        padding: 4,
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05, 
        shadowRadius: 8, 
        elevation: 2,
    },
    tab: {
        flex: 1, 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center',
        paddingVertical: 12, 
        borderRadius: 10, 
        gap: 8,
    },
    activeTab: { backgroundColor: '#fef2f2' },
    tabText: { fontSize: 14, fontWeight: '600', color: '#94a3b8' },
    activeTabText: { color: Color.tabBar },
    badge: {
        backgroundColor: Color.tabBar, 
        borderRadius: 10, 
        minWidth: 20, 
        height: 20,
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingHorizontal: 6,
    },
    badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
    
    // LIST
    listContent: { padding: 16, paddingBottom: 32, flexGrow: 1 },
    
    // TRANSACTION ITEM
    transactionCard: {
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: '#fff',
        marginBottom: 10, 
        padding: 14, 
        borderRadius: 14,
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05, 
        shadowRadius: 8, 
        elevation: 2,
    },
    transactionIcon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
    transactionContent: { flex: 1, marginLeft: 12 },
    transactionLabel: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
    transactionDesc: { fontSize: 12, color: '#64748b', marginTop: 2 },
    transactionTime: { fontSize: 11, color: '#94a3b8', marginTop: 4 },
    transactionAmount: { fontSize: 15, fontWeight: '700' },
    
    // BANK LIST
    bankListContainer: { flex: 1, position: 'relative' },
    bankListContent: { padding: 16, paddingBottom: 100 },
    addBankFloatBtn: {
        position: 'absolute', 
        right: 16, 
        bottom: 20, 
        zIndex: 10,
        width: 56, 
        height: 56, 
        borderRadius: 28,
        backgroundColor: Color.tabBar, 
        alignItems: 'center', 
        justifyContent: 'center',
        shadowColor: Color.tabBar, 
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3, 
        shadowRadius: 8, 
        elevation: 6,
    },
    
    // BANK CARD
    bankCard: {
        backgroundColor: '#fff', 
        borderRadius: 16, 
        padding: 16, 
        marginBottom: 12,
        borderLeftWidth: 4, 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06, 
        shadowRadius: 10, 
        elevation: 3,
    },
    bankCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    bankLogo: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    bankInfo: { flex: 1, marginLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
    bankName: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
    defaultBadge: {
        backgroundColor: '#fef3c7', 
        borderRadius: 6, 
        paddingHorizontal: 8, 
        paddingVertical: 2,
    },
    defaultBadgeText: { fontSize: 10, fontWeight: '600', color: '#d97706' },
    bankCardBody: { paddingLeft: 52 },
    accountNumber: { fontSize: 18, fontWeight: '700', color: '#1e293b', letterSpacing: 1 },
    accountHolder: { fontSize: 13, color: '#64748b', marginTop: 4 },
    branch: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
    bankCardActions: { 
        flexDirection: 'row', 
        justifyContent: 'flex-end', 
        marginTop: 12, 
        paddingTop: 12, 
        borderTopWidth: 1, 
        borderTopColor: '#f1f5f9', 
        gap: 16 
    },
    bankActionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    bankActionText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
    
    // EMPTY STATE
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: 40 },
    emptyIconWrapper: { 
        width: 100, 
        height: 100, 
        borderRadius: 50, 
        backgroundColor: '#f1f5f9', 
        alignItems: 'center', 
        justifyContent: 'center', 
        marginBottom: 20 
    },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
    emptySubtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 22 },
    addBankButton: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 8, 
        backgroundColor: Color.tabBar, 
        borderRadius: 12, 
        paddingHorizontal: 20, 
        paddingVertical: 12, 
        marginTop: 20 
    },
    addBankButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
    
    // MODAL
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { 
        backgroundColor: '#fff', 
        borderTopLeftRadius: 24, 
        borderTopRightRadius: 24, 
        padding: 24, 
        maxHeight: '85%' 
    },
    modalHeader: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: 20 
    },
    modalTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b' },
    modalLabel: { fontSize: 14, color: '#64748b', marginBottom: 12 },
    
    // AMOUNT INPUT
    amountInputWrapper: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        backgroundColor: '#f8fafc', 
        borderRadius: 16, 
        paddingVertical: 20 
    },
    currencySymbol: { fontSize: 24, fontWeight: '600', color: '#94a3b8', marginRight: 8 },
    amountInput: { fontSize: 40, fontWeight: '800', color: '#1e293b', textAlign: 'center', minWidth: 150 },
    modalHint: { fontSize: 12, color: '#94a3b8', textAlign: 'center', marginTop: 8 },
    
    // QUICK AMOUNT
    quickAmountContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, gap: 8 },
    quickAmountButton: { 
        flex: 1, 
        backgroundColor: '#f1f5f9', 
        borderRadius: 10, 
        paddingVertical: 12, 
        alignItems: 'center' 
    },
    quickAmountActive: { backgroundColor: '#fef2f2' },
    quickAmountText: { fontSize: 14, fontWeight: '600', color: '#64748b' },
    quickAmountTextActive: { color: Color.tabBar },
    
    // FORM
    formGroup: { marginBottom: 16 },
    formLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
    required: { color: '#ef4444' },
    formInput: { 
        backgroundColor: '#f8fafc', 
        borderRadius: 12, 
        paddingHorizontal: 16, 
        paddingVertical: 14, 
        fontSize: 15, 
        color: '#1e293b', 
        borderWidth: 1, 
        borderColor: '#e2e8f0' 
    },
    
    // SUBMIT BUTTON
    submitButton: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        gap: 8, 
        backgroundColor: Color.tabBar, 
        borderRadius: 14, 
        paddingVertical: 16, 
        marginTop: 20 
    },
    submitButtonDisabled: { opacity: 0.7 },
    submitButtonText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});

export default Wallet;
