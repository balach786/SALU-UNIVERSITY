import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HelpCircle, Phone, Mail } from 'lucide-react';

const faqs = [
  {
    category: 'Admissions',
    items: [
      {
        q: 'How do I apply for admission?',
        a: 'Create an account on the admission portal, complete your profile, select your desired program, upload required documents, and submit your application. The entire process is online.',
      },
      {
        q: 'What are the eligibility criteria?',
        a: 'Eligibility varies by program. Generally, you need a minimum of 50-65% marks in your previous qualification. Check the specific program details for exact requirements.',
      },
      {
        q: 'Can I apply for multiple programs?',
        a: 'Yes, you can apply for multiple programs. However, you need to submit a separate application and pay the processing fee for each program.',
      },
      {
        q: 'What is the last date to apply?',
        a: 'The admission deadline is published on the portal homepage and in notifications. Please check regularly for updates as deadlines may be extended.',
      },
    ],
  },
  {
    category: 'Documents & Fee',
    items: [
      {
        q: 'What documents are required?',
        a: 'You need to upload: CNIC/B-Form, Domicile certificate, Matric certificate, Intermediate certificate, Passport-size photograph, and Father\'s CNIC. Additional documents may be required for graduate programs.',
      },
      {
        q: 'How do I pay the application fee?',
        a: 'Download the fee challan from the portal and deposit it at any branch of the designated bank. Upload the paid challan copy on the portal to verify your payment.',
      },
      {
        q: 'Is the application fee refundable?',
        a: 'No, the application processing fee is non-refundable under any circumstances.',
      },
    ],
  },
  {
    category: 'Merit & Selection',
    items: [
      {
        q: 'How is the merit calculated?',
        a: 'Merit is calculated based on your academic performance in previous qualifications. The formula varies by program and is published in the admission policy.',
      },
      {
        q: 'When will the merit list be announced?',
        a: 'Merit lists are usually announced within 2-3 weeks after the application deadline. Check the portal and your email for notifications.',
      },
      {
        q: 'What if I am waitlisted?',
        a: 'Waitlisted candidates may be offered admission if selected candidates do not confirm their seats by the deadline. Keep checking the portal for updates.',
      },
    ],
  },
  {
    category: 'Technical',
    items: [
      {
        q: 'I forgot my password. What should I do?',
        a: 'Click on "Forgot Password" on the login page and enter your registered email. You will receive a password reset link via email.',
      },
      {
        q: 'I am facing technical issues. How can I get help?',
        a: 'Contact our technical support team at support@salu.edu.pk or call +92-747-660200 during office hours (Mon-Fri, 9 AM - 5 PM).',
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <div className="py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold">Frequently Asked Questions</h1>
          <p className="mt-2 text-muted-foreground">
            Find answers to common questions about the admission process
          </p>
        </div>

        <div className="space-y-6">
          {faqs.map((category) => (
            <Card key={category.category}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <HelpCircle className="h-5 w-5 text-primary" />
                  {category.category}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {category.items.map((item, index) => (
                    <AccordionItem key={index} value={`${category.category}-${index}`}>
                      <AccordionTrigger className="text-left">
                        {item.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {item.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Still need help */}
        <Card className="mt-12">
          <CardContent className="flex flex-col sm:flex-row items-center justify-center gap-6 p-8 text-center">
            <div>
              <h3 className="font-semibold text-lg">Still have questions?</h3>
              <p className="text-muted-foreground text-sm mt-1">Our admissions team is happy to help</p>
            </div>
            <div className="flex gap-3">
              <a href="tel:+92747660200" className="flex items-center gap-2 text-sm text-primary hover:underline">
                <Phone className="h-4 w-4" /> Call Us
              </a>
              <a href="mailto:admissions@salu.edu.pk" className="flex items-center gap-2 text-sm text-primary hover:underline">
                <Mail className="h-4 w-4" /> Email Us
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
