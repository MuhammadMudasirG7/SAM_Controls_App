import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Modal,
    Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function CustomDatePicker({ label, selectedDate, onSelectDate }) {
    const [modalVisible, setModalVisible] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    
    // Current calendar state
    const [currentMonth, setCurrentMonth] = useState(new Date(2026, 10, 1)); // November 2026 as shown in image

    const monthNames = [
        "January", "February", "March", "April", "May", "June", 
        "July", "August", "September", "October", "November", "December"
    ];

    const daysOfWeek = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

    const handleOpen = () => {
        setIsFocused(true);
        setModalVisible(true);
    };

    const handleClose = () => {
        setIsFocused(false);
        setModalVisible(false);
    };

    // Helper to generate grid days for the month
    const getDaysInMonth = (year, month) => {
        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();
        const prevMonthDays = new Date(year, month, 0).getDate();

        let days = [];

        // Previous month trailing days
        for (let i = firstDay - 1; i >= 0; i--) {
            days.push({ day: prevMonthDays - i, currentMonth: false });
        }

        // Current month days
        for (let i = 1; i <= totalDays; i++) {
            days.push({ day: i, currentMonth: true });
        }

        // Next month leading days to complete 35 or 42 grid
        const remainingCells = days.length <= 35 ? 35 - days.length : 42 - days.length;
        for (let i = 1; i <= remainingCells; i++) {
            days.push({ day: i, currentMonth: false });
        }

        return days;
    };

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const calendarDays = getDaysInMonth(year, month);

    const changeMonth = (direction) => {
        setCurrentMonth(new Date(year, month + direction, 1));
    };

    return (
        <View style={styles.container}>
            {label && <Text style={styles.labelText}>{label}</Text>}
            
            {/* Input Field Box */}
            <TouchableOpacity 
                style={[styles.inputBox, isFocused && styles.inputBoxFocused]} 
                onPress={handleOpen}
                activeOpacity={0.8}
            >
                <Text style={styles.inputText}>
                    {selectedDate || "mm/dd/yyyy"}
                </Text>
                <Ionicons name="calendar-outline" size={18} color="#344054" />
            </TouchableOpacity>

            {/* Popup Modal for Calendar */}
            <Modal
                transparent={true}
                visible={modalVisible}
                animationType="fade"
                onRequestClose={handleClose}
            >
                <TouchableOpacity 
                    style={styles.modalOverlay} 
                    activeOpacity={1} 
                    onPress={handleClose}
                >
                    <View style={styles.popupContainer}>
                        
                        {/* Header: Month & Year + Arrows */}
                        <View style={styles.popupHeader}>
                            <View style={styles.monthSelectorRow}>
                                <Text style={styles.monthYearText}>
                                    {monthNames[month]} {year}
                                </Text>
                                <Ionicons name="chevron-down" size={14} color="#344054" style={{marginLeft: 4}} />
                            </View>
                            <View style={styles.arrowGroup}>
                                <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.arrowBtn}>
                                    <Ionicons name="arrow-up" size={16} color="#344054" />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => changeMonth(1)} style={[styles.arrowBtn, {marginLeft: 12}]}>
                                    <Ionicons name="arrow-down" size={16} color="#344054" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Days of week header */}
                        <View style={styles.weekRow}>
                            {daysOfWeek.map((d, index) => (
                                <Text key={index} style={styles.weekDayText}>{d}</Text>
                            ))}
                        </View>

                        {/* Calendar Grid */}
                        <View style={styles.gridContainer}>
                            {calendarDays.map((item, index) => {
                                const isSelected = selectedDate === `${month + 1}/${item.day}/${year}` && item.currentMonth;
                                // As shown in image, day 6 is selected with a bold border and blue background
                                const isDefaultHighlighted = item.currentMonth && item.day === 6 && month === 10; 

                                return (
                                    <TouchableOpacity
                                        key={index}
                                        style={[
                                            styles.dayCell,
                                            (isSelected || isDefaultHighlighted) && styles.selectedDayCell
                                        ]}
                                        onPress={() => {
                                            if (item.currentMonth) {
                                                const formatted = `${String(month + 1).padStart(2, '0')}/${String(item.day).padStart(2, '0')}/${year}`;
                                                onSelectDate(formatted);
                                                setModalVisible(false);
                                                setIsFocused(false);
                                            }
                                        }}
                                    >
                                        <Text style={[
                                            styles.dayText,
                                            !item.currentMonth && styles.dimmedDayText,
                                            (isSelected || isDefaultHighlighted) && styles.selectedDayText
                                        ]}>
                                            {item.day}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%', // Parent layout ke hisab se responsive
        marginVertical: 4,
    },
    labelText: {
        fontSize: 13,
        color: '#344054',
        marginBottom: 6,
        fontWeight: '700',
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#D0D5DD', // 👈 Clean lightweight border (Same as leave type dropdown)
        borderRadius: 10,
        paddingHorizontal: 14,
        height: 46, // 👈 Height 46px match kar di hai
        backgroundColor: '#FFFFFF',
    },
    inputBoxFocused: {
        borderColor: '#0B6655', // 👈 Focus state par theme green color
        borderWidth: 1.5,
    },
    inputText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#101828',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    popupContainer: {
        width: 280,
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 16,
        shadowColor: '#101828',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 8,
        borderWidth: 1,
        borderColor: '#EAECF0',
    },
    popupHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    monthSelectorRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    monthYearText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#101828',
    },
    arrowGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    arrowBtn: {
        padding: 4,
    },
    weekRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 8,
    },
    weekDayText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#667085',
        width: 32,
        textAlign: 'center',
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    dayCell: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 3,
        borderRadius: 6,
    },
    selectedDayCell: {
        backgroundColor: '#007AFF',
        borderWidth: 1,
        borderColor: '#101828',
    },
    dayText: {
        fontSize: 13,
        color: '#101828',
        fontWeight: '500',
    },
    dimmedDayText: {
        color: '#D0D5DD',
    },
    selectedDayText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
});