import React, { useEffect } from 'react';
import { getCertificates, getStudents, getCourses } from '../../services/store';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { formatDate } from '../../lib/utils';
import { generateCertificatePDF } from '../../lib/pdf';
import confetti from 'canvas-confetti';
import { Award, Download, CheckCircle2, ShieldCheck } from 'lucide-react';

export const StudentCertificatesPage: React.FC = () => {
  const students = getStudents();
  const currentStudent = students.find((s) => s.id === 'stu-1' || s.studentId === 'STU-2026-001') || students[0];
  const courses = getCourses();

  const certificates = getCertificates().filter((c) => c.studentId === currentStudent?.id);

  useEffect(() => {
    if (certificates.length > 0) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // confetti fallback
      }
    }
  }, [certificates.length]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text-primary">Graduation Certificates & Credentials</h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Download authenticated completion credentials and share cryptographic verification codes with employers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {certificates.map((cert) => {
          const course = courses.find((c) => c.id === cert.courseId);

          return (
            <Card key={cert.id} className="p-6 border-2 border-amber-200/60 bg-gradient-to-b from-amber-50/20 to-white space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-xl bg-amber-100 text-amber-800">
                    <Award className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-text-primary">{course?.title}</h3>
                    <p className="font-mono text-xs text-primary font-semibold mt-0.5">{cert.certificateNumber}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-text-secondary border-t border-border pt-3">
                <p>
                  <strong className="text-text-primary">Graduate Recipient:</strong> {currentStudent?.fullName}
                </p>
                <p>
                  <strong className="text-text-primary">Grade Awarded:</strong>{' '}
                  <span className="font-bold text-emerald-700">{cert.grade}</span>
                </p>
                <p>
                  <strong className="text-text-primary">Issue Date:</strong> {formatDate(cert.issueDate)}
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  Verification Code: {cert.verificationCode}
                </p>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between">
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center">
                  <ShieldCheck className="h-4 w-4 mr-1" />
                  Accredited & Verified
                </span>

                {currentStudent && course && (
                  <Button
                    size="sm"
                    onClick={() => generateCertificatePDF(cert, currentStudent, course)}
                    className="text-xs"
                  >
                    <Download className="h-3.5 w-3.5 mr-1" />
                    Download Official PDF
                  </Button>
                )}
              </div>
            </Card>
          );
        })}

        {certificates.length === 0 && (
          <Card className="p-12 text-center text-xs text-text-secondary md:col-span-2">
            No certificates issued yet. Complete your course curriculum and evaluations to earn your certificate.
          </Card>
        )}
      </div>
    </div>
  );
};
