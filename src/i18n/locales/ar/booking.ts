// الشاشات 15–22: التوفر والتقويم وملعب كرة القدم والحجز الأسبوعي.
export const booking = {
  avail: {
    selectedState: 'محدد', memberRate: 'سعر العضوية', standardRate: 'السعر القياسي', open: '{count} متاح', left: 'تبقّى {count}',
    configurable: 'قابل للتهيئة', arenaPro: 'أرينا برو', selectSlot: 'اختر وقتًا', memberNote: 'خصم العضو −15٪ عند الدفع', view: 'طريقة العرض',
    day: 'يوم', week: 'أسبوع', list: 'قائمة', fullCalendar: 'التقويم الكامل', prevWeek: 'الأسبوع السابق', nextWeek: 'الأسبوع التالي', selectDate: 'اختر التاريخ', full: 'ممتلئ',
    selectTime: 'اختر الوقت', footballTime: 'وقت المباراة', format: 'نمط اللعب', formatLabel: 'نمط اللعب', filters: 'التصفية', allCourts: 'كل الملاعب',
    courtFilter: 'تصفية الملاعب', timeFilter: 'تصفية الوقت', listMeta: '{court} · {duration}', slots: { zero: 'لا أوقات', one: 'وقت واحد', two: 'وقتان', few: '{count} أوقات', many: '{count} وقتًا', other: '{count} وقت' }, noMatch: 'لا توجد أوقات تطابق التصفية.',
    timeOfDay: 'فترة اليوم', selectCourt: 'اختر الملعب', duration: 'المدة', ratesVat: 'جميع الأسعار شاملة الضريبة', sessionDuration: 'مدة الجلسة',
    legendAvailable: 'متاح', legendHeld: 'محجوز مؤقتًا', legendBooked: 'محجوز / صيانة', repeat: 'كرّر أسبوعيًا', repeatDetail: 'اجعل الوقت المختار مباراة متكررة.',
    courtSelector: 'اختيار الملعب', maintShort: '{court} · صيانة',
  },
  map: {
    padel: 'خريطة الملاعب', badminton: 'خريطة الصالة', padelNote: 'البوابة الدوّارة B · اضغط على الملعب', badmintonNote: '3 ملاعب داخلية', padelSmall: 'الجناح الزجاجي', badmintonSmall: 'صالة داخلية مكيّفة',
    selected: 'محدد', available: 'متاح', current: 'الحالي', open: 'متاح',
  },
  pitchMap: {
    map: 'خريطة الملعب', northArrow: 'الشمال ↑', blocked: 'حجز في المنطقة الجنوبية الغربية يحجب الأنماط المتداخلة.', chooseTime: 'اختر وقتًا', reserved: 'محجوز لمباراة 5 ضد 5',
    legendSelected: 'محدد', legendBlocked: 'محجوب بالتداخل', legendBooked: 'محجوز', illustrative: 'مخطط توضيحي. مناطق الملعب الفعلية قابلة للتهيئة.',
  },
  calendar: { close: 'إغلاق التقويم', prev: 'الشهر السابق', next: 'الشهر التالي', dates: 'تواريخ الحجز', unavailable: '{date} غير متاح', legend: 'محدد · صيانة', rates: 'الأسعار بالريال شاملة الضريبة', confirm: 'تأكيد {date}' },
  series: {
    weeklyBadge: 'أسبوعي', day: 'اليوم', time: 'الوقت', durationLabel: 'المدة',
    title: 'التكرار الأسبوعي', heading: 'اجعلها مباراة منتظمة.', detail: 'احجز الملعب والوقت نفسيهما كل أسبوع.', weekly: 'جناح البادل · أسبوعي',
    start: 'تاريخ البدء', end: 'تاريخ الانتهاء', count: 'عدد الجلسات', upTo: 'حتى 12 أسبوعًا', less: 'تقليل الجلسات', more: 'زيادة الجلسات',
    weeks: { one: 'أسبوع واحد', two: 'أسبوعان', few: '{count} أسابيع', many: '{count} أسبوعًا', other: '{count} أسبوع' }, custom: 'مخصص', customLabel: 'عدد جلسات مخصص', weeksLabel: 'عدد الأسابيع', schedule: 'الجدول المطلوب',
    sessions: { zero: 'لا جلسات', one: 'جلسة واحدة', two: 'جلستان', few: '{count} جلسات', many: '{count} جلسة', other: '{count} جلسة' },
    check: 'تحقق من التوفر', empty: 'اختر وقت بادل متاحًا لإعداد حجز أسبوعي.', chooseTime: 'اختر وقتًا',
    review: 'مراجعة المباريات الأسبوعية', every: 'كل {day}', perSession: '{range} · {count} دقيقة لكل جلسة', excluded: 'التواريخ المتخطاة لا تُحتسب في الإجمالي.',
    availability: 'توفر الجلسات', ofAvailable: '{count} من {total} متاحة', skipped: 'متخطاة', available: 'متاح', unavailable: 'غير متاح',
    anotherTime: 'اختر وقتًا آخر', changeCourt: 'غيّر الملعب', skip: 'تخطَّ هذا التاريخ', undo: 'تراجع عن التخطي',
    noTimes: 'لا توجد أوقات بديلة في هذا الملعب لهذا التاريخ.', noCourt: 'لا يوجد ملعب آخر متاح في هذا الوقت.',
    finance: 'الملخص المالي', vatIncluded: 'شامل الضريبة', included: 'الجلسات المشمولة', skippedCount: 'الجلسات المتخطاة', breakdown: 'عرض تفاصيل ضريبة القيمة المضافة',
    subtotal: 'المجموع الفرعي', vat: 'ضريبة القيمة المضافة (15٪)', total: 'الإجمالي المستحق', resolve: 'عالج التواريخ غير المتاحة أو تخطّها للمتابعة.', pay: 'المتابعة إلى الدفع · {price}',
  },
}
