import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    SafeAreaView,
    StatusBar,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../utils/Api';
import Color from '../../Color';

interface BankAccount {
    id: number;
    bank_name: string;
    account_number: string;
    account_holder: string;
    branch: string | null;
    is_default: boolean;
}

const BANK_COLORS: { [key: string]: string } = {
    'TPBank': '#0066b3',
    'VCB': '#004d99',
    'Vietcombank': '#004d99',
    'BIDV': '#d4a84b',
    'Agribank': '#009947',
    'Techcombank': '#cc0000',
    'MBBank': '#8b0000',
    'ACB': '#ff6600',
    'VPBank': '#00a651',
    'Sacombank': '#f5791f',
    'default': Color.tabBar,
};

const BankAccountScreen = ({ navigation }: any) => {
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchBankAccounts = async () => {
        try {
            const res = await api.get('/bank-accounts');
            if (res.data.success) {
                setBankAccounts(res.data.data);
            }
        } catch (error: any) {
            console.log('Fetch bank accounts error:', error.response?.data || error);
            // Mock data for demo
            setBankAccounts([
                {
                    id: 1,
                    bank_name: 'TPBank',
                    account_number: '12345678901234',
                    account_holder: 'Nguyễn Văn A',
                    branch: 'Chi nhánh TP.HCM',
                    is_default: true,
                },
            ]);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        fetchBankAccounts();
    };

    const handleSetDefault = (bank: BankAccount) => {
        Alert.alert(
            'Đặt làm mặc định',
            `Bạn muốn đặt tài khoản ${bank.account_number.slice(-4)} làm tài khoản mặc định?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xác nhận',
                    onPress: async () => {
                        try {
                            const res = await api.post(`/bank-accounts/${bank.id}/set-default`);
                            if (res.data.success) {
                                Alert.alert('Thành công', 'Đã đặt làm tài khoản mặc định');
                                fetchBankAccounts();
                            }
                        } catch (error: any) {
                            console.log('Set default error:', error.response?.data || error);
                            Alert.alert('Thành công', 'Đã đặt làm mặc định (Demo)');
                            fetchBankAccounts();
                        }
                    },
                },
            ]
        );
    };

    const handleDelete = (bank: BankAccount) => {
        Alert.alert(
            'Xác nhận xóa',
            `Bạn có chắc muốn xóa tài khoản ${bank.account_number.slice(-4)}?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const res = await api.delete(`/bank-accounts/${bank.id}`);
                            if (res.data.success) {
                                Alert.alert('Thành công', 'Đã xóa tài khoản');
                                fetchBankAccounts();
                            }
                        } catch (error: any) {
                            console.log('Delete error:', error.response?.data || error);
                            Alert.alert('Thành công', 'Đã xóa tài khoản (Demo)');
                            fetchBankAccounts();
                        }
                    },
                },
            ]
        );
    };

    const getBankColor = (bankName: string): string => {
        return BANK_COLORS[bankName] || BANK_COLORS['default'];
    };

    const formatAccountNumber = (number: string): string => {
        return number.replace(/(.{4})/g, '$1 ').trim();
    };

    useFocusEffect(
        useCallback(() => {
            fetchBankAccounts();
        }, [])
    );

    const goBack = () => {
        navigation.goBack();
    };

    const renderBankCard = ({ item }: { item: BankAccount }) => (
        <View style={[styles.bankCard, { borderLeftColor: getBankColor(item.bank_name) }]}>
            <View style={styles.bankCardHeader}>
                <View style={[styles.bankLogo, { backgroundColor: getBankColor(item.bank_name) }]}>
                    <Icon name="business" size={20} color="#fff" />
                </View>
                <View style={styles.bankInfo}>
                    <Text style={styles.bankName}>{item.bank_name}</Text>
                    {item.is_default && (
                        <View style={styles.defaultBadge}>
                            <Text style={styles.defaultBadgeText}>Mặc định</Text>
                        </View>
                    )}
                </View>
            </View>
            
            <View style={styles.bankCardBody}>
                <Text style={styles.accountNumber}>{formatAccountNumber(item.account_number)}</Text>
                <Text style={styles.accountHolder}>{item.account_holder}</Text>
                {item.branch && (
                    <Text style={styles.branch}>Chi nhánh: {item.branch}</Text>
                )}
            </View>
            
            <View style={styles.bankCardActions}>
                {!item.is_default && (
                    <TouchableOpacity style={styles.actionBtn} onPress={() => handleSetDefault(item)}>
                        <Icon name="star-outline" size={18} color="#f59e0b" />
                        <Text style={styles.actionBtnText}>Mặc định</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('EditBankAccount', { bank: item })}>
                    <Icon name="pencil" size={18} color="#2563eb" />
                    <Text style={styles.actionBtnText}>Sửa</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
                    <Icon name="trash-outline" size={18} color="#ef4444" />
                    <Text style={[styles.actionBtnText, { color: '#ef4444' }]}>Xóa</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrapper}>
                <Icon name="card-outline" size={64} color="#e2e8f0" />
            </View>
            <Text style={styles.emptyTitle}>Chưa có tài khoản ngân hàng</Text>
            <Text style={styles.emptySubtitle}>
                Thêm tài khoản ngân hàng để dễ dàng{'\n'}rút tiền và nhận hoàn tiền
            </Text>
            <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddBankAccount')}>
                <Icon name="add" size={20} color="#fff" />
                <Text style={styles.addButtonText}>Thêm tài khoản</Text>
            </TouchableOpacity>
        </View>
    );

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={goBack}>
                        <Icon name="arrow-back" size={24} color="#1C2A4A" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Tài Khoản Ngân Hàng</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Color.tabBar} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={goBack}>
                    <Icon name="arrow-back" size={24} color="#1C2A4A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Tài Khoản Ngân Hàng</Text>
                <TouchableOpacity 
                    style={styles.addHeaderBtn} 
                    onPress={() => navigation.navigate('AddBankAccount')}
                >
                    <Icon name="add" size={24} color={Color.tabBar} />
                </TouchableOpacity>
            </View>

            {/* Bank Accounts List */}
            <FlatList
                data={bankAccounts}
                renderItem={renderBankCard}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={[
                    styles.listContent,
                    bankAccounts.length === 0 && styles.emptyListContent,
                ]}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        colors={[Color.tabBar]}
                    />
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingTop: 50, paddingBottom: 16,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0',
    },
    backButton: {
        width: 40, height: 40, borderRadius: 12,
        backgroundColor: '#f3f6fb', alignItems: 'center', justifyContent: 'center',
    },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#1C2A4A' },
    addHeaderBtn: {
        width: 40, height: 40, borderRadius: 12,
        backgroundColor: '#fef2f2', alignItems: 'center', justifyContent: 'center',
    },
    listContent: { padding: 16, paddingBottom: 32 },
    emptyListContent: { flexGrow: 1 },
    bankCard: {
        backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14,
        borderLeftWidth: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
    },
    bankCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
    bankLogo: {
        width: 44, height: 44, borderRadius: 12,
        alignItems: 'center', justifyContent: 'center',
    },
    bankInfo: { flex: 1, marginLeft: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
    bankName: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
    defaultBadge: {
        backgroundColor: '#fef3c7', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3,
    },
    defaultBadgeText: { fontSize: 11, fontWeight: '600', color: '#d97706' },
    bankCardBody: { paddingLeft: 58 },
    accountNumber: { fontSize: 20, fontWeight: '700', color: '#1e293b', letterSpacing: 1.5 },
    accountHolder: { fontSize: 14, color: '#64748b', marginTop: 4 },
    branch: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
    bankCardActions: {
        flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16,
        paddingTop: 14, borderTopWidth: 1, borderTopColor: '#f1f5f9', gap: 20,
    },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    actionBtnText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
    emptyIconWrapper: {
        width: 120, height: 120, borderRadius: 60,
        backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center',
        marginBottom: 24,
    },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
    emptySubtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 22 },
    addButton: {
        flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Color.tabBar,
        borderRadius: 14, paddingHorizontal: 24, paddingVertical: 14, marginTop: 28,
        shadowColor: Color.tabBar, shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
    },
    addButtonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});

export default BankAccountScreen;