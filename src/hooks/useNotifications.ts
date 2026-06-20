import { useState, useEffect } from 'react';
import type { PriceDropNotice } from '../types/PriceDropNotice.ts';

const MAX_BUFFER_SIZE = 100;

export function useNotifications() {
    const userRole = localStorage.getItem("role");
    const [liveNotice, setLiveNotice] = useState<PriceDropNotice | null>(null);
    const [showNotice, setShowNotice] = useState(false);
    const [isTrayOpen, setIsTrayOpen] = useState(false);

    const [notifications, setNotifications] = useState<PriceDropNotice[]>(() => {
        if (userRole === "ROLE_LANDLORD" || userRole === "LANDLORD" || userRole === "ADMIN") return [];
        try {
            const cached = localStorage.getItem("rentease_notifications");
            return cached ? JSON.parse(cached) : [];
        } catch (e) {
            return [];
        }
    });

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    const markSingleAsRead = (index: number) => {
        setNotifications(prev => prev.map((item, idx) => idx === index ? { ...item, isRead: true } : item));
    };

    useEffect(() => {
        if (userRole === "ROLE_LANDLORD" || userRole === "LANDLORD" || userRole === "ADMIN") return;
        localStorage.setItem("rentease_notifications", JSON.stringify(notifications));
    }, [notifications, userRole]);

    useEffect(() => {
        if (userRole === "ROLE_LANDLORD" || userRole === "LANDLORD" || userRole === "ADMIN") return;

        let socket: WebSocket | null = null;
        let reconnectTimer: number | null = null;
        let lastToastTime = 0;

        const connectWS = () => {
            socket = new WebSocket("ws://localhost:8080/ws/notifications");

            socket.onmessage = (event) => {
                try {
                    const rawData = JSON.parse(event.data);
                    const now = Date.now();
                    const newNotice: PriceDropNotice = {
                        ...rawData,
                        isRead: false,
                        receivedAt: new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' })
                    };

                    if (now - lastToastTime > 2000) {
                        setTimeout(() => setShowNotice(false), 6000);
                        setLiveNotice(newNotice);
                        setShowNotice(true);
                        lastToastTime = now;
                    }

                    setNotifications(prev => {
                        const updated = [newNotice, ...prev];
                        return updated.length > MAX_BUFFER_SIZE ? updated.slice(0, MAX_BUFFER_SIZE) : updated;
                    });
                } catch (err) {
                    console.error("解析广播流失败", err);
                }
            };

            socket.onclose = (event) => {
                if (event.code !== 1000) {
                    reconnectTimer = window.setTimeout(() => connectWS(), 5000);
                }
            };
        };

        const initTimer = setTimeout(() => connectWS(), 500);

        return () => {
            clearTimeout(initTimer);
            if (reconnectTimer) clearTimeout(reconnectTimer);
            if (socket && socket.readyState <= 1) socket.close(1000, "Unmounted");
        };
    }, [userRole]);

    return {
        notifications,
        unreadCount,
        liveNotice,
        showNotice,
        setShowNotice,
        isTrayOpen,
        setIsTrayOpen,
        markAllAsRead,
        markSingleAsRead
    };
}