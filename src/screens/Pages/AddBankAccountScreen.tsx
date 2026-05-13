import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    SafeAreaView,
    StatusBar,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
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

interface Props {
    navigation: any;
    route: { params?: { bank?: BankAccount } };
}

const BANKS = [
    { code: 'TPBank', name: 'TPBank', color: '#0066b3' },
    { code: 'Vietcombank', name: 'Vietcombank (VCB)', color: '#004d99' },
    { code: 'Vietinbank', name: 'Vietinbank', color: '#0066b3' },
    { code: 'BIDV', name: 'BIDV', color: '#d4a84b' },
    { code: 'Agribank', name: 'Agribank', color: '#009947' },
    { code: 'Techcombank', name: 'Techcombank', color: '#cc0000' },
    { code: 'MBBank', name: 'MBBank', color: '#8b0000' },
    { code: 'ACB', name: 'ACB', color: '#ff6600' },
    { code: 'VPBank', name: 'VPBank', color: '#00a651' },
    { code: 'Sacombank', name: 'Sacombank', color: '#f5791f' },
    { code: 'Shinhanbank', name: 'Shinhan Bank', color: '#0066b3' },
    { code: 'Standard Chartered', name: 'Standard Chartered', color: '#0066b3' },
    { code: 'Citibank', name: 'Citibank', color: '#0066b3' },
    { code: 'HD Bank', name: 'HD Bank', color: '#0066b3' },
    { code: 'OCB', name: 'OCB', color: '#0066b3' },
    { code: 'PVCombank', name: 'PVCombank', color: '#0066b3' },
    { code: 'SeABank', name: 'SeABank', color: '#0066b3' },
    { code: 'Other', name: 'Ngân hàng khác', color: Color.tabBar },
];

const AddBankAccountScreen: React.FC<Props> = ({ navigation, route }) => {
    const editingBank = route.params?.bank;
    const isEditing = !!editingBank;

    const [selectedBank, setSelectedBank] = useState<string>(editingBank?.bank_name || '');
    const [accountNumber, setAccountNumber] = useState<string>(editingBank?.account_number || '');
    const [accountHolder, setAccountHolder] = useState<string>(editingBank?.account_holder || '');
    const [branch, setBranch] = useState<string>(editingBank?.branch || '');
    const [isSaving, setIsSaving] = useState(false);
    const [showBankPicker, setShowBankPicker] = useState(false);

    const selectedBankInfo = BANKS.find(b => b.code === selectedBank) || BANKS[BANKS.length - 1];

    const handleSave = async () => {
        // Validation
        if (!selectedBank || selectedBank === 'Other') {
            Alert.alert('Lỗi', 'Vui lòng chọn ngân hàng');
            return;
        }
        if (!accountNumber.trim()) {
            Alert.alert('Lỗi', 'Vui lòng nhập số tài khoản');
            return;
        }
        if (!accountHolder.trim()) {
            Alert.alert('Lỗi', 'Vui lòng nhập tên chủ tài khoản');
            return;
        }
        if (accountHolder.trim().length < 3) {
            Alert.alert('Lỗi', 'Tên chủ tài khoản không hợp lệ');
            return;
        }

        setIsSaving(true);
        try {
            const data = {
                bank_name: selectedBank,
                account_number: accountNumber.trim().replace(/\s/g, ''),
                account_holder: accountHolder.trim(),
                branch: branch.trim() || null,
            };

            let res;
            if (isEditing) {
                res = await api.put(`/bank-accounts/${editingBank.id}`, data);
            } else {
                res = await api.post('/bank-accounts', data);
            }

            if (res.data.success) {
                Alert.alert(
                    'Thành công',
                    isEditing ? 'Cập nhật tài khoản thành công' : 'Thêm tài khoản thành công',
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            }
        } catch (error: any) {
            console.log('Save bank error:', error.response?.data || error);
            const errorMsg = error.response?.data?.message || 'Đã xảy ra lỗi';
            Alert.alert('Lỗi', errorMsg);
        } finally {
            setIsSaving(false);
        }
    };

    const goBack = () => {
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={goBack}>
                    <Icon name="arrow-back" size={24} color="#1C2A4A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {isEditing ? 'Sửa tài khoản' : 'Thêm tài khoản'}
                </Text>
                <View style={{ width: 40 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Info Card */}
                    <View style={styles.infoCard}>
                        <Icon name="information-circle" size={20} color={Color.tabBar} />
                        <Text style={styles.infoText}>
                            Thông tin tài khoản ngân hàng dùng để nhận hoàn tiền và rút tiền về ví
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        {/* Bank Selector */}
                        <View style={styles.formGroup}>
                            <Text style={styles.formLabel}>Ngân hàng <Text style={styles.required}>*</Text></Text>
                            <TouchableOpacity
                                style={styles.selectButton}
                                onPress={() => setShowBankPicker(!showBankPicker)}
                            >
                                {selectedBank ? (
                                    <View style={styles.selectedBank}>
                                        <View style={[styles.bankDot, { backgroundColor: selectedBankInfo.color }]} />
                                        <Text style={styles.selectText}>{selectedBankInfo.name}</Text>
                                    </View>
                                ) : (
                                    <Text style={styles.placeholderText}>Chọn ngân hàng</Text>
                                )}
                                <Icon name={showBankPicker ? 'chevron-up' : 'chevron-down'} size={20} color="#94a3b8" />
                            </TouchableOpacity>

                            {/* Bank Picker Dropdown */}
                            {showBankPicker && (
                                <View style={styles.pickerDropdown}>
                                    <ScrollView style={styles.pickerScroll} nestedScrollEnabled>
                                        {BANKS.map((bank) => (
                                            <TouchableOpacity
                                                key={bank.code}
                                                style={[
                                                    styles.pickerItem,
                                                    selectedBank === bank.code && styles.pickerItemSelected,
                                                ]}
                                                onPress={() => {
                                                    setSelectedBank(bank.code);
                                                    setShowBankPicker(false);
                                                }}
                                            >
                                                <View style={[styles.bankDot, { backgroundColor: bank.color }]} />
                                                <Text style={[
                                                    styles.pickerItemText,
                                                    selectedBank === bank.code && styles.pickerItemTextSelected,
                                                ]}>
                                                    {bank.name}
                                                </Text>
                                                {selectedBank === bank.code && (
                                                    <Icon name="checkmark" size={20} color={Color.tabBar} />
                                                )}
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        {/* Account Number */}
                        <View style={styles.formGroup}>
                            <Text style={styles.formLabel}>Số tài khoản <Text style={styles.required}>*</Text></Text>
                            <View style={styles.inputWrapper}>
                                <Icon name="card-outline" size={20} color="#94a3b8" />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Nhập số tài khoản"
                                    placeholderTextColor="#94a3b8"
                                    value={accountNumber}
                                    onChangeText={setAccountNumber}
                                    keyboardType="numeric"
                                    maxLength={20}
                                />
                            </View>
                        </View>

                        {/* Account Holder */}
                        <View style={styles.formGroup}>
                            <Text style={styles.formLabel}>Tên chủ tài khoản <Text style={styles.required}>*</Text></Text>
                            <View style={styles.inputWrapper}>
                                <Icon name="person-outline" size={20} color="#94a3b8" />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Nhập tên chủ tài khoản"
                                    placeholderTextColor="#94a3b8"
                                    value={accountHolder}
                                    onChangeText={setAccountHolder}
                                    autoCapitalize="words"
                                />
                            </View>
                        </View>

                        {/* Branch */}
                        <View style={styles.formGroup}>
                            <Text style={styles.formLabel}>Chi nhánh</Text>
                            <View style={styles.inputWrapper}>
                                <Icon name="business-outline" size={20} color="#94a3b8" />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="VD: Chi nhánh TP.HCM"
                                    placeholderTextColor="#94a3b8"
                                    value={branch}
                                    onChangeText={setBranch}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Save Button */}
                    <TouchableOpacity
                        style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
                        onPress={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <Icon name={isEditing ? 'checkmark-circle' : 'add-circle'} size={22} color="#fff" />
                                <Text style={styles.saveButtonText}>
                                    {isEditing ? 'Lưu thay đổi' : 'Thêm tài khoản'}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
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
    keyboardView: { flex: 1 },
    scrollContent: { padding: 16, paddingBottom: 40 },
    infoCard: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: '#fef2f2', borderRadius: 12, padding: 14, marginBottom: 20,
    },
    infoText: { flex: 1, fontSize: 13, color: '#64748b', lineHeight: 20 },
    form: { gap: 0 },
    formGroup: { marginBottom: 18, zIndex: 1 },
    formLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
    required: { color: '#ef4444' },
    selectButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14,
        borderWidth: 1, borderColor: '#e2e8f0',
    },
    selectedBank: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    bankDot: { width: 12, height: 12, borderRadius: 6 },
    selectText: { fontSize: 15, color: '#1e293b' },
    placeholderText: { fontSize: 15, color: '#94a3b8' },
    pickerDropdown: {
        marginTop: 4, backgroundColor: '#fff', borderRadius: 12,
        borderWidth: 1, borderColor: '#e2e8f0', overflow: 'hidden',
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
    },
    pickerScroll: { maxHeight: 250 },
    pickerItem: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 14, paddingVertical: 14,
        borderBottomWidth: 1, borderBottomColor: '#f1f5f9',
    },
    pickerItemSelected: { backgroundColor: '#fef2f2' },
    pickerItemText: { flex: 1, fontSize: 15, color: '#1e293b', marginLeft: 10 },
    pickerItemTextSelected: { fontWeight: '600', color: Color.tabBar },
    inputWrapper: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14,
        borderWidth: 1, borderColor: '#e2e8f0',
    },
    textInput: { flex: 1, fontSize: 15, color: '#1e293b', padding: 0 },
    saveButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
        backgroundColor: Color.tabBar, borderRadius: 14, paddingVertical: 16, marginTop: 20,
        shadowColor: Color.tabBar, shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
    },
    saveButtonDisabled: { opacity: 0.7 },
    saveButtonText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});

export default AddBankAccountScreen;