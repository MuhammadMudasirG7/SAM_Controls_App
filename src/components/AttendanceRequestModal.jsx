import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Modal,
    TextInput,
    ActivityIndicator,
    ScrollView,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { translations, getGlobalLang, subscribeLang } from '../../i18n';
import CustomDatePicker from '../components/reuseableComponens/CustomDatePicker';

export default function AttendanceRequestModal({
    visible,
    onClose,
    employeeId = 'EMP-10482',
    serverAddress = 'http://192.168.100.199:8081',
    initialDate = '',
    onSuccess
}) {
    const [currentLang, setCurrentLang] = useState(getGlobalLang());
    const [requestType, setRequestType] = useState('correction'); // 'correction', 'forgot_checkout', 'late_entry'
    const [selectedDate, setSelectedDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
    const [checkInTime, setCheckInTime] = useState('09:00');
    const [checkOutTime, setCheckOutTime] = useState('18:00');
    const [reason, setReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const unsubscribe = subscribeLang((newLang) => {
            setCurrentLang(newLang);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (initialDate) {
            setSelectedDate(initialDate);
        }
    }, [initialDate]);

    const t = translations[currentLang] || translations.en;
    const isRtl = currentLang === 'ur' || currentLang === 'ar';

    const cleanBaseUrl = (serverAddress || 'http://192.168.100.199:8081').replace(/\/+$/, '');

    const handleSubmit = async () => {
        if (!reason.trim()) {
            Alert.alert(
                currentLang === 'ur' ? 'معذرت' : 'Error',
                currentLang === 'ur' ? 'براہ کرم درخواست ki waja likhein.' : 'Please enter a reason for your request.'
            );
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch(`${cleanBaseUrl}/api/attendance/request`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId,
                    date: selectedDate,
                    requestType,
                    checkInTime,
                    checkOutTime,
                    reason: reason.trim()
                })
            });

            const json = await response.json();

            if (response.ok && json.success) {
                Alert.alert(
                    currentLang === 'ur' ? 'کامیابی' : 'Success',
                    currentLang === 'ur' ? 'آپ کی درخواست جمع ہو گئی ہے۔ Admin کی منظوری کا انتظار کریں۔' : 'Attendance request submitted successfully.'
                );
                setReason('');
                if (onSuccess) onSuccess();
                onClose();
            } else {
                Alert.alert('Error', json.error || 'Failed to submit request.');
            }
        } catch (err) {
            console.log('Attendance request submission error:', err);
            Alert.alert('Network Error', 'Could not connect to server.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
            <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={[styles.modalCardContainer, { direction: isRtl ? 'rtl' : 'ltr' }]}>
                    <View style={styles.topHandleBar} />

                    <View style={[styles.headerRow, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                        <Text style={styles.headerTitle}>
                            {currentLang === 'ur' ? 'حاضری کی درخواست' : 'Attendance Request'}
                        </Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={22} color="#667085" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                        {/* Request Type Selector */}
                        <Text style={[styles.fieldLabel, { textAlign: isRtl ? 'right' : 'left' }]}>
                            {currentLang === 'ur' ? 'درخواست کی قسم' : 'Request Type'}
                        </Text>
                        <View style={[styles.typeSelectorRow, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                            <TouchableOpacity
                                style={[styles.typeOptionBtn, requestType === 'correction' && styles.activeTypeBtn]}
                                onPress={() => setRequestType('correction')}
                            >
                                <Text style={[styles.typeOptionText, requestType === 'correction' && styles.activeTypeText]}>
                                    {currentLang === 'ur' ? 'تصحیح (Correction)' : 'Mis-punch'}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.typeOptionBtn, requestType === 'forgot_checkout' && styles.activeTypeBtn]}
                                onPress={() => setRequestType('forgot_checkout')}
                            >
                                <Text style={[styles.typeOptionText, requestType === 'forgot_checkout' && styles.activeTypeText]}>
                                    {currentLang === 'ur' ? 'چیک آؤٹ بھول گیا' : 'Forgot Check-out'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Date Component Integration using onSelectDate */}
                        <Text style={[styles.fieldLabel, { textAlign: isRtl ? 'right' : 'left' }]}>
                            {currentLang === 'ur' ? 'تاریخ' : 'Date'}
                        </Text>
                        <CustomDatePicker
                            selectedDate={selectedDate}
                            onSelectDate={(date) => setSelectedDate(date)}
                        />

                        {/* Timing Inputs */}
                        <View style={[styles.timingGridRow, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                            <View style={{ flex: 1, marginEnd: isRtl ? 0 : 6, marginStart: isRtl ? 6 : 0 }}>
                                <Text style={[styles.fieldLabel, { textAlign: isRtl ? 'right' : 'left' }]}>
                                    {currentLang === 'ur' ? 'چیک ان وقت' : 'Check-In Time'}
                                </Text>
                                <View style={styles.inputBoxRow}>
                                    <TextInput
                                        style={[styles.textInputStyle, { textAlign: 'center' }]}
                                        value={checkInTime}
                                        onChangeText={setCheckInTime}
                                        placeholder="09:00"
                                    />
                                </View>
                            </View>

                            <View style={{ flex: 1, marginStart: isRtl ? 0 : 6, marginEnd: isRtl ? 6 : 0 }}>
                                <Text style={[styles.fieldLabel, { textAlign: isRtl ? 'right' : 'left' }]}>
                                    {currentLang === 'ur' ? 'چیک آؤٹ وقت' : 'Check-Out Time'}
                                </Text>
                                <View style={styles.inputBoxRow}>
                                    <TextInput
                                        style={[styles.textInputStyle, { textAlign: 'center' }]}
                                        value={checkOutTime}
                                        onChangeText={setCheckOutTime}
                                        placeholder="18:00"
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Reason Input */}
                        <Text style={[styles.fieldLabel, { textAlign: isRtl ? 'right' : 'left' }]}>
                            {currentLang === 'ur' ? 'وجہ (Reason)' : 'Reason / Note'}
                        </Text>
                        <View style={[styles.inputBoxRow, { height: 80, alignItems: 'flex-start', paddingTop: 8 }]}>
                            <TextInput
                                style={[styles.textInputStyle, { textAlign: isRtl ? 'right' : 'left', height: '100%' }]}
                                value={reason}
                                onChangeText={setReason}
                                multiline
                                placeholder={currentLang === 'ur' ? 'وجہ درج کریں (مثلاً client meeting کی وجہ سے)...' : 'Enter reason (e.g. GPS error or client meeting)...'}
                            />
                        </View>

                        {/* Submit Button */}
                        <TouchableOpacity
                            style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
                            onPress={handleSubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <Text style={styles.submitBtnText}>
                                    {currentLang === 'ur' ? 'درخواست بھیجیں' : 'Submit Request'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </ScrollView>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalCardContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '85%' },
    topHandleBar: { width: 40, height: 4, backgroundColor: '#D0D5DD', borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
    headerRow: { justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#101828' },
    closeBtn: { padding: 4 },
    fieldLabel: { fontSize: 13, fontWeight: '600', color: '#344054', marginTop: 12, marginBottom: 6 },
    typeSelectorRow: { justifyContent: 'space-between', marginBottom: 6 },
    typeOptionBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#D0D5DD', alignItems: 'center', marginHorizontal: 3, backgroundColor: '#F9FAFB' },
    activeTypeBtn: { backgroundColor: '#E6F4F1', borderColor: '#0B6655' },
    typeOptionText: { fontSize: 12, fontWeight: '600', color: '#475467' },
    activeTypeText: { color: '#0B6655' },
    inputBoxRow: { height: 46, borderRadius: 10, borderWidth: 1, borderColor: '#D0D5DD', backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
    textInputStyle: { flex: 1, fontSize: 14, color: '#101828' },
    timingGridRow: { justifyContent: 'space-between', marginTop: 4 },
    submitBtn: { height: 48, borderRadius: 12, backgroundColor: '#0B6655', justifyContent: 'center', alignItems: 'center', marginTop: 22 },
    submitBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' }
});