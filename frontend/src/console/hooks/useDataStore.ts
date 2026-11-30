import { useState, useEffect } from 'react';
import { dataStore } from '@/console/services/dataStore';

export function useDataStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = dataStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return unsubscribe;
  }, []);

  return {
    currentUser: dataStore.getCurrentUser(),
    authLoading: dataStore.isAuthLoading(),
    login: dataStore.login.bind(dataStore),
    demoLogin: dataStore.demoLogin.bind(dataStore),
    requestPasswordReset: dataStore.requestPasswordReset.bind(dataStore),
    logout: dataStore.logout.bind(dataStore),
    switchRole: dataStore.switchRole.bind(dataStore),
    // Students
    students: dataStore.getStudents(),
    getStudentById: dataStore.getStudentById.bind(dataStore),
    addStudent: dataStore.addStudent.bind(dataStore),
    updateStudent: dataStore.updateStudent.bind(dataStore),
    deleteStudent: dataStore.deleteStudent.bind(dataStore),
    // Enquiries
    enquiries: dataStore.getEnquiries(),
    addEnquiry: dataStore.addEnquiry.bind(dataStore),
    updateEnquiry: dataStore.updateEnquiry.bind(dataStore),
    convertEnquiryToAdmission: dataStore.convertEnquiryToAdmission.bind(dataStore),
    // Courses & Batches
    courses: dataStore.getCourses(),
    addCourse: dataStore.addCourse.bind(dataStore),
    batches: dataStore.getBatches(),
    addBatch: dataStore.addBatch.bind(dataStore),
    // Finance
    invoices: dataStore.getInvoices(),
    addInvoice: dataStore.addInvoice.bind(dataStore),
    payments: dataStore.getPayments(),
    recordPayment: dataStore.recordPayment.bind(dataStore),
    // Placements
    jobs: dataStore.getJobs(),
    addJob: dataStore.addJob.bind(dataStore),
    interviews: dataStore.getInterviews(),
    scheduleInterview: dataStore.scheduleInterview.bind(dataStore),
    // Certificates
    certificates: dataStore.getCertificates(),
    issueCertificate: dataStore.issueCertificate.bind(dataStore),
    // Communications & Logs
    notifications: dataStore.getNotifications(),
    sendNotification: dataStore.sendNotification.bind(dataStore),
    markNotificationAsRead: dataStore.markNotificationAsRead.bind(dataStore),
    activities: dataStore.getActivities(),
    logActivity: dataStore.logActivity.bind(dataStore),
    // Academics
    assignments: dataStore.getAssignments(),
    addAssignment: dataStore.addAssignment.bind(dataStore),
    examinations: dataStore.getExaminations(),
    addExamination: dataStore.addExamination.bind(dataStore),
    // Staff
    staff: dataStore.getStaff(),
    updateStaffRole: dataStore.updateStaffRole.bind(dataStore),
  };
}
