import React, { ReactNode, ReactElement } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
  fallback?: ReactElement;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  errorCount: number;
}

/**
 * ErrorBoundary component that catches JavaScript errors in child components
 * and displays a fallback UI instead of crashing the entire app.
 * 
 * @example
 * ```tsx
 * <ErrorBoundary onError={(error, info) => console.log(error, info)}>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends React.Component<Props, State> {
  private resetErrorTimeout: NodeJS.Timeout | null = null;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error details for monitoring
    console.error('Error caught by ErrorBoundary:', error, errorInfo);

    // Update state with error information
    this.setState(prevState => ({
      errorInfo,
      errorCount: prevState.errorCount + 1,
    }));

    // Call optional error handler prop
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Auto-reset after 30 seconds in development
    if (process.env.NODE_ENV === 'development') {
      if (this.resetErrorTimeout) {
        clearTimeout(this.resetErrorTimeout);
      }
      this.resetErrorTimeout = setTimeout(() => {
        this.resetError();
      }, 30000);
    }
  }

  componentWillUnmount() {
    if (this.resetErrorTimeout) {
      clearTimeout(this.resetErrorTimeout);
    }
  }

  resetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    const { hasError, error, errorInfo, errorCount } = this.state;
    const { children, fallback } = this.props;

    if (hasError && error) {
      // Use custom fallback if provided
      if (fallback) {
        return fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8">
            {/* Error Icon */}
            <div className="flex justify-center mb-4">
              <div className="bg-red-100 rounded-full p-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
            </div>

            {/* Error Title */}
            <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
              Oops! Something went wrong
            </h1>

            {/* Error Message */}
            <p className="text-gray-600 text-center mb-4">
              We encountered an unexpected error. Our team has been notified.
            </p>

            {/* Error Details (Development Only) */}
            {process.env.NODE_ENV === 'development' && errorInfo && (
              <details className="mb-4 p-3 bg-gray-100 rounded text-xs text-gray-700 max-h-32 overflow-auto">
                <summary className="cursor-pointer font-semibold mb-2">
                  Error Details
                </summary>
                <p className="font-mono break-words whitespace-pre-wrap mb-2">
                  {error.toString()}
                </p>
                {errorInfo.componentStack && (
                  <p className="font-mono break-words whitespace-pre-wrap text-gray-600">
                    {errorInfo.componentStack}
                  </p>
                )}
              </details>
            )}

            {/* Error Count Badge */}
            {errorCount > 1 && (
              <p className="text-sm text-amber-600 text-center mb-4">
                Error count: {errorCount}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={this.resetError}
                variant="default"
                className="flex-1"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button
                onClick={() => (window.location.href = '/')}
                variant="outline"
                className="flex-1"
              >
                <Home className="w-4 h-4 mr-2" />
                Go Home
              </Button>
            </div>

            {/* Support Text */}
            <p className="text-xs text-gray-500 text-center mt-4">
              If the problem persists, please contact{' '}
              <a href="mailto:support@wezon.app" className="underline text-blue-600">
                support@wezon.app
              </a>
            </p>
          </div>
        </div>
      );
    }

    return children;
  }
}

export default ErrorBoundary;
