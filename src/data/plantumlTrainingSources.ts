// Authored PlantUML training sources, shared by reader and both ZIPs.
export const PLANTUML_TRAINING_SOURCES = [
  {
    topicSlug: "plantuml",
    filename: "plantuml-intro.puml",
    source: `@startuml
left to right direction
skinparam packageStyle rectangle

actor "طالب جامعي" as Student
actor "مسؤول المعمل" as Staff

rectangle "نظام إدارة العهد والمختبرات" {
  usecase "تصفح كتالوج المعدات" as UC_Browse
  usecase "تقديم طلب استعارة" as UC_Request
  usecase "التحقق من أهلية الحساب" as UC_Verify
  usecase "مراجعة واعتماد الطلب" as UC_Approve
${'  '}
  UC_Request ..> UC_Verify : <<include>>
}

Student --> UC_Browse
Student --> UC_Request
Staff --> UC_Approve

@enduml`,
  },
  {
    topicSlug: "use-case-diagram",
    filename: "borrowhub-use-case.puml",
    source: `@startuml
left to right direction
skinparam packageStyle rectangle
skinparam shadowing false
skinparam actorStyle awesome

actor "طالب معتمد\\n(Student)" as Student
actor "مسؤول المعمل\\n(Staff)" as Staff
actor "نظام المراقبة الآلي\\n(System Scheduler)" as System

rectangle "حدود نظام BorrowHub (System Boundary)" {
  ' حالات استخدام الطالب
  usecase "تصفح كتالوج المعدات" as UC_Browse
  usecase "تقديم طلب استعارة" as UC_Apply
  usecase "التحقق من أهلية الحساب وسقف الإعارة" as UC_Eligibility
  usecase "إلغاء طلب معلق" as UC_Cancel
  usecase "متابعة حالة العهد الشخصية" as UC_MyLoans

  ' حالات استخدام مسؤول المعمل
  usecase "مراجعة واعتماد أو رفض الطلبات" as UC_Review
  usecase "تسجيل التسليم المادي للأصل" as UC_Handover
  usecase "تسجيل استلام وفحص المعدة" as UC_Return
  usecase "توثيق تقرير التلف والأضرار" as UC_DamageReport
  usecase "جرد ومراجعة رصيد المخزون" as UC_AuditStock

  ' حالات النظام المؤتمتة
  usecase "إلغاء الطلبات المتأخرة عن مهلة 48 ساعة" as UC_Expire
  usecase "رصد العهد المتأخرة عن موعد الإرجاع" as UC_MarkOverdue

  ' علاقات التضمين الإلزامي <<include>>
  UC_Apply ..> UC_Eligibility : <<include>>

  ' علاقات التمديد الشرطي <<extend>>
  UC_DamageReport ..> UC_Return : <<extend>>\\n(عند اكتشاف ضرر مادي)
}

' ربط الفواعل بالصلاحيات
Student --> UC_Browse
Student --> UC_Apply
Student --> UC_Cancel
Student --> UC_MyLoans

Staff --> UC_Review
Staff --> UC_Handover
Staff --> UC_Return
Staff --> UC_AuditStock

System --> UC_Expire
System --> UC_MarkOverdue

@enduml`,
  },
] as const;

export type PlantUmlTrainingSource = typeof PLANTUML_TRAINING_SOURCES[number];

export function plantUmlSourceHtml(example: PlantUmlTrainingSource) {
  return example.source.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function plantUmlSourceDataUrl(example: PlantUmlTrainingSource) {
  return "data:text/plain;charset=utf-8," + encodeURIComponent(example.source);
}

export function plantUmlSourceArchivePath(example: PlantUmlTrainingSource) {
  return `course/topics/${example.topicSlug}/examples/${example.filename}`;
}
