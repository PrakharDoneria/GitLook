'use client';

import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';

interface PayPalButtonWrapperProps {
  clientId: string;
  amount: string;
  description: string;
  onSuccess: () => void;
  onError: (err: any) => void;
}

const PayPalButtonWrapper = ({ clientId, amount, description, onSuccess, onError }: PayPalButtonWrapperProps) => {
  const initialOptions = {
    clientId: clientId,
    currency: 'USD',
    intent: 'capture',
  };

  return (
    <PayPalScriptProvider options={initialOptions}>
      <PayPalButtons
        style={{ layout: 'vertical', color: 'blue', shape: 'rect', label: 'paypal' }}
        createOrder={(data, actions) => {
          return actions.order.create({
            purchase_units: [
              {
                description: description,
                amount: {
                  value: amount,
                  currency_code: 'USD',
                },
              },
            ],
          });
        }}
        onApprove={async (data, actions) => {
          const order = await actions.order?.capture();
          if (order && order.status === 'COMPLETED') {
            onSuccess();
          } else {
            onError('Payment was not completed successfully.');
          }
        }}
        onError={(err) => {
            onError('An error occurred with the PayPal transaction.');
            console.error('PayPal Error:', err);
        }}
      />
    </PayPalScriptProvider>
  );
};

export default PayPalButtonWrapper;
