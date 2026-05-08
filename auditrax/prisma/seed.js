const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const controls = [
  // ── Organizational controls (5.x) ──
  { controlId: '5.1',  name: 'Policies for information security',                                    category: 'Organizational' },
  { controlId: '5.2',  name: 'Information security roles and responsibilities',                       category: 'Organizational' },
  { controlId: '5.3',  name: 'Segregation of duties',                                                category: 'Organizational' },
  { controlId: '5.4',  name: 'Management responsibilities',                                           category: 'Organizational' },
  { controlId: '5.5',  name: 'Contact with authorities',                                              category: 'Organizational' },
  { controlId: '5.6',  name: 'Contact with special interest groups',                                  category: 'Organizational' },
  { controlId: '5.7',  name: 'Threat intelligence',                                                   category: 'Organizational' },
  { controlId: '5.8',  name: 'Information security in project management',                            category: 'Organizational' },
  { controlId: '5.9',  name: 'Inventory of information and other associated assets',                  category: 'Organizational' },
  { controlId: '5.10', name: 'Acceptable use of information and other associated assets',             category: 'Organizational' },
  { controlId: '5.11', name: 'Return of assets',                                                      category: 'Organizational' },
  { controlId: '5.12', name: 'Classification of information',                                         category: 'Organizational' },
  { controlId: '5.13', name: 'Labelling of information',                                              category: 'Organizational' },
  { controlId: '5.14', name: 'Information transfer',                                                  category: 'Organizational' },
  { controlId: '5.15', name: 'Access control',                                                        category: 'Organizational' },
  { controlId: '5.16', name: 'Identity management',                                                   category: 'Organizational' },
  { controlId: '5.17', name: 'Authentication information',                                            category: 'Organizational' },
  { controlId: '5.18', name: 'Access rights',                                                         category: 'Organizational' },
  { controlId: '5.19', name: 'Information security in supplier relationships',                        category: 'Organizational' },
  { controlId: '5.20', name: 'Addressing information security within supplier agreements',            category: 'Organizational' },
  { controlId: '5.21', name: 'Managing information security in the ICT supply chain',                category: 'Organizational' },
  { controlId: '5.22', name: 'Monitoring, review and change management of supplier services',        category: 'Organizational' },
  { controlId: '5.23', name: 'Information security for use of cloud services',                       category: 'Organizational' },
  { controlId: '5.24', name: 'Information security incident management planning and preparation',    category: 'Organizational' },
  { controlId: '5.25', name: 'Assessment and decision on information security events',               category: 'Organizational' },
  { controlId: '5.26', name: 'Response to information security incidents',                           category: 'Organizational' },
  { controlId: '5.27', name: 'Learning from information security incidents',                         category: 'Organizational' },
  { controlId: '5.28', name: 'Collection of evidence',                                               category: 'Organizational' },
  { controlId: '5.29', name: 'Information security during disruption',                               category: 'Organizational' },
  { controlId: '5.30', name: 'ICT readiness for business continuity',                                category: 'Organizational' },
  { controlId: '5.31', name: 'Legal, statutory, regulatory and contractual requirements',            category: 'Organizational' },
  { controlId: '5.32', name: 'Intellectual property rights',                                         category: 'Organizational' },
  { controlId: '5.33', name: 'Protection of records',                                                category: 'Organizational' },
  { controlId: '5.34', name: 'Privacy and protection of personally identifiable information',        category: 'Organizational' },
  { controlId: '5.35', name: 'Independent review of information security',                           category: 'Organizational' },
  { controlId: '5.36', name: 'Compliance with policies, rules and standards for information security', category: 'Organizational' },
  { controlId: '5.37', name: 'Documented operating procedures',                                      category: 'Organizational' },

  // ── People controls (6.x) ──
  { controlId: '6.1', name: 'Screening',                                                              category: 'People' },
  { controlId: '6.2', name: 'Terms and conditions of employment',                                     category: 'People' },
  { controlId: '6.3', name: 'Information security awareness, education and training',                 category: 'People' },
  { controlId: '6.4', name: 'Disciplinary process',                                                   category: 'People' },
  { controlId: '6.5', name: 'Responsibilities after termination or change of employment',             category: 'People' },
  { controlId: '6.6', name: 'Confidentiality or non-disclosure agreements',                          category: 'People' },
  { controlId: '6.7', name: 'Remote working',                                                         category: 'People' },
  { controlId: '6.8', name: 'Information security event reporting',                                   category: 'People' },

  // ── Physical controls (7.x) ──
  { controlId: '7.1',  name: 'Physical security perimeters',                                          category: 'Physical' },
  { controlId: '7.2',  name: 'Physical entry',                                                        category: 'Physical' },
  { controlId: '7.3',  name: 'Securing offices, rooms and facilities',                               category: 'Physical' },
  { controlId: '7.4',  name: 'Physical security monitoring',                                          category: 'Physical' },
  { controlId: '7.5',  name: 'Protecting against physical and environmental threats',                 category: 'Physical' },
  { controlId: '7.6',  name: 'Working in secure areas',                                               category: 'Physical' },
  { controlId: '7.7',  name: 'Clear desk and clear screen',                                           category: 'Physical' },
  { controlId: '7.8',  name: 'Equipment siting and protection',                                       category: 'Physical' },
  { controlId: '7.9',  name: 'Security of assets off-premises',                                       category: 'Physical' },
  { controlId: '7.10', name: 'Storage media',                                                         category: 'Physical' },
  { controlId: '7.11', name: 'Supporting utilities',                                                  category: 'Physical' },
  { controlId: '7.12', name: 'Cabling security',                                                      category: 'Physical' },
  { controlId: '7.13', name: 'Equipment maintenance',                                                 category: 'Physical' },
  { controlId: '7.14', name: 'Secure disposal or re-use of equipment',                               category: 'Physical' },

  // ── Technological controls (8.x) ──
  { controlId: '8.1',  name: 'User endpoint devices',                                                category: 'Technological' },
  { controlId: '8.2',  name: 'Privileged access rights',                                             category: 'Technological' },
  { controlId: '8.3',  name: 'Information access restriction',                                       category: 'Technological' },
  { controlId: '8.4',  name: 'Access to source code',                                                category: 'Technological' },
  { controlId: '8.5',  name: 'Secure authentication',                                                category: 'Technological' },
  { controlId: '8.6',  name: 'Capacity management',                                                  category: 'Technological' },
  { controlId: '8.7',  name: 'Protection against malware',                                           category: 'Technological' },
  { controlId: '8.8',  name: 'Management of technical vulnerabilities',                              category: 'Technological' },
  { controlId: '8.9',  name: 'Configuration management',                                             category: 'Technological' },
  { controlId: '8.10', name: 'Information deletion',                                                 category: 'Technological' },
  { controlId: '8.11', name: 'Data masking',                                                         category: 'Technological' },
  { controlId: '8.12', name: 'Data leakage prevention',                                              category: 'Technological' },
  { controlId: '8.13', name: 'Information backup',                                                   category: 'Technological' },
  { controlId: '8.14', name: 'Redundancy of information processing facilities',                      category: 'Technological' },
  { controlId: '8.15', name: 'Logging',                                                              category: 'Technological' },
  { controlId: '8.16', name: 'Monitoring activities',                                                category: 'Technological' },
  { controlId: '8.17', name: 'Clock synchronization',                                                category: 'Technological' },
  { controlId: '8.18', name: 'Use of privileged utility programs',                                   category: 'Technological' },
  { controlId: '8.19', name: 'Installation of software on operational systems',                      category: 'Technological' },
  { controlId: '8.20', name: 'Networks security',                                                    category: 'Technological' },
  { controlId: '8.21', name: 'Security of network services',                                         category: 'Technological' },
  { controlId: '8.22', name: 'Segregation of networks',                                              category: 'Technological' },
  { controlId: '8.23', name: 'Web filtering',                                                        category: 'Technological' },
  { controlId: '8.24', name: 'Use of cryptography',                                                  category: 'Technological' },
  { controlId: '8.25', name: 'Secure development life cycle',                                        category: 'Technological' },
  { controlId: '8.26', name: 'Application security requirements',                                    category: 'Technological' },
  { controlId: '8.27', name: 'Secure system architecture and engineering principles',                category: 'Technological' },
  { controlId: '8.28', name: 'Secure coding',                                                        category: 'Technological' },
  { controlId: '8.29', name: 'Security testing in development and acceptance',                       category: 'Technological' },
  { controlId: '8.30', name: 'Outsourced development',                                               category: 'Technological' },
  { controlId: '8.31', name: 'Separation of development, test and production environments',         category: 'Technological' },
  { controlId: '8.32', name: 'Change management',                                                    category: 'Technological' },
  { controlId: '8.33', name: 'Test information',                                                     category: 'Technological' },
  { controlId: '8.34', name: 'Protection of information systems during audit testing',               category: 'Technological' },
];

async function main() {
  console.log('Seeding ISO 27001:2022 controls...');

  for (const control of controls) {
    await prisma.control.upsert({
      where: { controlId: control.controlId },
      update: { name: control.name, category: control.category },
      create: control,
    });
  }

  console.log(`Seeded ${controls.length} controls.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
