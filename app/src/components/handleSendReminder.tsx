import React, { useEffect, useState, } from 'react';
import { sendFeeReminder } from '~/services/whatsappService';


interface ClientFeeDetails {
  id: string;
  name: string;
  phone: string;
  profileImage: string;
  feeDetails: {
    plan: 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';
    lastFeeDate: string;
  };
}
const PLAN_DURATIONS = {
  monthly: 30,
  quarterly: 90,
  'half-yearly': 180,
  yearly: 365,
};


const calculateDaysRemaining = (lastFeeDate: string, planType: keyof typeof PLAN_DURATIONS) => {
    const lastDate = new Date(lastFeeDate);
    const durationInDays = PLAN_DURATIONS[planType];
    const dueDate = new Date(lastDate.getTime() + durationInDays * 24 * 60 * 60 * 1000);
    const today = new Date();
    const remainingDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return { remainingDays, dueDate };
  };

  const getFeeStatus = (daysRemaining: number) => {
    if (daysRemaining < 0) {
      return 'overdue';
    } else if (daysRemaining <= 10) {
      return 'upcoming';
    } else {
      return 'active';
    }
  };

 const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };


const handleSendReminder = async (client: ClientFeeDetails) => {
    //const [sendingReminder, setSendingReminder] = useState<string | null>(null);
    let SendingReminder;
    console.log('Reminder sent successfully!');
    try {
      SendingReminder=client.id;
      const { remainingDays, dueDate } = calculateDaysRemaining(
        client.feeDetails.lastFeeDate,
        client.feeDetails.plan
      );
      
      const response = await sendFeeReminder({
        phone: client.phone, 
        name: client.name,
        dueDate: formatDate(dueDate),
        planType: client.feeDetails.plan,
        daysOverdue: remainingDays < 0 ? Math.abs(remainingDays) : remainingDays,
      });

      if (response.success) {
        console.log('Reminder sent successfully!');
      } else {
        //setModalMessage(`Failed to send reminder: ${response.error}`);
      }
      //setModalVisible(true);
    } catch (error: any) {
      console.error('Error sending reminder:', error);
    //   setModalMessage(`Error: ${error.message}`);
    //   setModalVisible(true);
    } finally {
      SendingReminder=(null);
    }
  };

  export default handleSendReminder;