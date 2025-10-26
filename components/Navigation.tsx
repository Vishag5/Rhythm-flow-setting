'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { CheckSquare, Brain, BookOpen, Users, LogOut, User } from 'lucide-react';
import colors from '@/constants/colors';
import { useTasks } from '@/contexts/TaskContext';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { isTimerRunning } = useTasks();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const tabs = [
    { name: 'Rhythm', href: '/tasks', icon: CheckSquare },
    { name: 'Reset', href: '/mindfulness', icon: Brain },
    { name: 'Reflect', href: '/reflections', icon: BookOpen },
    { name: 'Community', href: '/community', icon: Users },
  ];

  const handleLogout = () => {
    logout();
    router.push('/auth');
  };

  return (
    <>
      {/* User Menu Modal */}
      {showUserMenu && (
        <div
          onClick={() => setShowUserMenu(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(74, 68, 88, 0.6)',
            zIndex: 999,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            paddingBottom: '80px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: colors.white,
              borderRadius: '20px',
              padding: '20px',
              margin: '0 20px',
              maxWidth: '400px',
              width: '100%',
              boxShadow: `0 8px 32px ${colors.shadowColor}`,
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '16px',
              paddingBottom: '16px',
              borderBottom: `1px solid ${colors.cardBorder}`,
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: `${colors.coral}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <User size={24} color={colors.coral} />
              </div>
              <div>
                <p style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary }}>
                  {user?.name}
                </p>
                <p style={{ fontSize: '14px', color: colors.textSecondary }}>
                  @{user?.username}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                backgroundColor: `${colors.error}10`,
                border: `1px solid ${colors.error}`,
                borderRadius: '12px',
                cursor: 'pointer',
                color: colors.error,
                fontSize: '15px',
                fontWeight: 600,
              }}
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      )}

      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: colors.white,
          borderTop: `1px solid ${colors.cardBorder}`,
          display: 'flex',
          justifyContent: 'space-around',
          padding: '12px 0',
          zIndex: 50,
          boxShadow: '0 -2px 8px rgba(74, 68, 88, 0.05)',
          opacity: isTimerRunning ? 0 : 1,
          pointerEvents: isTimerRunning ? 'none' : 'auto',
          transition: 'opacity 0.3s ease-in-out',
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          
          return (
            <Link
              key={tab.href}
              href={tab.href}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                padding: '8px 12px',
                color: isActive ? colors.coral : colors.textSecondary,
                textDecoration: 'none',
                transition: 'all 0.2s',
              }}
            >
              <Icon size={24} />
              <span style={{ fontSize: '12px', fontWeight: 500 }}>{tab.name}</span>
            </Link>
          );
        })}
        
        {/* User Profile Icon */}
        <button
          onClick={() => setShowUserMenu(true)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            padding: '8px 12px',
            backgroundColor: 'transparent',
            border: 'none',
            color: colors.textSecondary,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <User size={24} />
          <span style={{ fontSize: '12px', fontWeight: 500 }}>Profile</span>
        </button>
      </nav>
    </>
  );
}

