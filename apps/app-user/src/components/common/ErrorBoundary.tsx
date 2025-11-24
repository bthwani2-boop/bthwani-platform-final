import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

interface Props {
  children: ReactNode;
  /** شاشة الخطأ المخصصة */
  fallback?: ReactNode;
  /** callback عند حدوث خطأ */
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  /** إظهار تفاصيل الخطأ (للتطوير فقط) */
  showDetails?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * ErrorBoundary - حاجز الأخطاء
 * يلتقط أخطاء React ويعرض شاشة بديلة
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });

    // إرسال الخطأ للـ logging service
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // يمكن إضافة Sentry أو Crashlytics هنا
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View style={styles.container}>
          <View style={styles.content}>
            <Text style={styles.emoji}>😔</Text>
            <Text style={styles.title}>حدث خطأ غير متوقع</Text>
            <Text style={styles.message}>
              نعتذر عن هذا الخطأ. يرجى المحاولة مرة أخرى.
            </Text>

            <TouchableOpacity style={styles.button} onPress={this.handleRetry}>
              <Text style={styles.buttonText}>إعادة المحاولة</Text>
            </TouchableOpacity>

            {this.props.showDetails && __DEV__ && this.state.error && (
              <ScrollView style={styles.detailsContainer}>
                <Text style={styles.detailsTitle}>تفاصيل الخطأ (للتطوير):</Text>
                <Text style={styles.detailsText}>
                  {this.state.error.toString()}
                </Text>
                {this.state.errorInfo && (
                  <Text style={styles.detailsText}>
                    {this.state.errorInfo.componentStack}
                  </Text>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

/**
 * withErrorBoundary - HOC لإضافة ErrorBoundary
 */
export function withErrorBoundary<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) {
  return function WithErrorBoundaryWrapper(props: P) {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  };
}

/**
 * ScreenErrorBoundary - حاجز أخطاء للشاشات
 * مع تصميم مخصص للشاشات الكاملة
 */
export const ScreenErrorBoundary: React.FC<{
  children: ReactNode;
  screenName?: string;
}> = ({ children, screenName }) => {
  const handleError = (error: Error, errorInfo: ErrorInfo) => {
    // Log to analytics
    console.error(`Error in screen ${screenName}:`, error);
  };

  return (
    <ErrorBoundary onError={handleError} showDetails={__DEV__}>
      {children}
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    maxWidth: 320,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#0066CC',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#0066CC',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  detailsContainer: {
    marginTop: 24,
    maxHeight: 200,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 12,
    width: '100%',
  },
  detailsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#991B1B',
    marginBottom: 8,
  },
  detailsText: {
    fontSize: 10,
    color: '#7F1D1D',
    fontFamily: 'monospace',
  },
});

export default ErrorBoundary;

