import { expect, test } from '@playwright/test';
import { DEFAULT_PROJECT_PROFILE, LEARNER_PROFILE_STORAGE_KEY, PROMPT_VARIABLES_STORAGE_KEY } from '../src/lib/promptVariables';

const profile = LEARNER_PROFILE_STORAGE_KEY;
const localKey = PROMPT_VARIABLES_STORAGE_KEY;
const slug = 'prompt-16-project-specific-stitch-master-prompt-generator';

test('unread shared prompt values are distinguished from examples and read retry preserves pending edits', async ({ page }) => {
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(({profile,localKey,slug}) => {
    localStorage.setItem(profile, JSON.stringify({projectName:'المشروع المحفوظ',targetAudience:'جمهور محفوظ'}));
    localStorage.setItem(localKey, JSON.stringify({[slug]: {representativeScreen:'شاشة محفوظة'}}));
    const get = Storage.prototype.getItem;
    const state = window as unknown as { blockedPromptRead: boolean };
    state.blockedPromptRead = true;
    Storage.prototype.getItem = function(key:string) {
      if(key===profile && state.blockedPromptRead) throw new DOMException('Test blocked read','SecurityError');
      return get.call(this,key);
    };
  },{profile,localKey,slug});
  await page.goto('/prompts/'+slug);
  const panel=page.getByRole('region',{name:'نص البرومبت وأدواته'});
  const variables=panel.getByRole('button',{name:/^تخصيص بالمتغيرات/});
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  const issue=panel.getByRole('region',{name:'ما قدرنا نؤكّد قراءة كل المدخلات المحفوظة'});
  const retry=issue.getByRole('button',{name:'أعد قراءة المدخلات'});
  const name=panel.getByLabel('اسم المشروع',{exact:true});
  const audience=panel.getByLabel('الفئة المستهدفة',{exact:true});
  const screen=panel.getByLabel('الشاشة الممثلة الأولى',{exact:true});
  await expect(issue).toContainText('المدخلات المشتركة: تعذّرت القراءة من التخزين.');
  await expect(issue).not.toContainText('مدخلات هذا البرومبت الخاصة:');
  await expect(name).toHaveValue(DEFAULT_PROJECT_PROFILE.projectName);
  await expect(screen).toHaveValue('شاشة محفوظة');
  expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await name.fill('مسودة غير محفوظة');
  await expect(panel.getByText('تعذّر حفظ بعض المدخلات.',{exact:false})).toBeVisible();
  await retry.press('Enter');
  await expect(retry).toBeFocused();
  await expect(name).toHaveValue('مسودة غير محفوظة');
  await page.evaluate(() => { (window as unknown as {blockedPromptRead:boolean}).blockedPromptRead=false; });
  const savedBefore=await page.evaluate(key=>localStorage.getItem(key),profile);
  await retry.press('Enter');
  await expect(issue).toHaveCount(0);
  await expect(name).toBeFocused();
  await expect(name).toHaveValue('مسودة غير محفوظة');
  await expect(audience).toHaveValue('جمهور محفوظ');
  expect(await page.evaluate(key=>localStorage.getItem(key),profile)).toBe(savedBefore);
  await expect(panel.getByText('تعذّر حفظ بعض المدخلات.',{exact:false})).toBeVisible();
  await panel.getByRole('button',{name:'أعد محاولة حفظ المدخلات'}).press('Enter');
  await expect(name).toHaveValue('مسودة غير محفوظة');
  expect(JSON.parse((await page.evaluate(key=>localStorage.getItem(key),profile))!).projectName).toBe('مسودة غير محفوظة');

  // Synthetic storage event after a previously verified read; keep current view.
  await page.evaluate(key=>{
    (window as unknown as {blockedPromptRead:boolean}).blockedPromptRead=true;
    dispatchEvent(new StorageEvent('storage',{key,storageArea:localStorage}));
  },profile);
  await expect(issue).toBeVisible();
  await expect(name).toHaveValue('مسودة غير محفوظة');
  await expect(audience).toHaveValue('جمهور محفوظ');
  await page.evaluate(({key})=>{
    (window as unknown as {blockedPromptRead:boolean}).blockedPromptRead=false;
    localStorage.setItem(key,JSON.stringify({projectName:'قراءة جديدة',targetAudience:'جمهور جديد'}));
  },{key:profile});
  await retry.press('Enter');
  await expect(issue).toHaveCount(0);
  await expect(name).toHaveValue('قراءة جديدة');
  await expect(screen).toHaveValue('شاشة محفوظة');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('invalid saved fields warn by scope without rewriting, preserving valid fields and ignoring irrelevant local data',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(({profile,localKey,slug})=>{
    localStorage.setItem(profile,JSON.stringify({projectName:'',targetAudience:17}));
    localStorage.setItem(localKey,JSON.stringify({[slug]:{representativeScreen:42,visualDirection:'نمط معروف'}}));
  },{profile,localKey,slug});
  await page.goto('/prompts/'+slug);
  const panel=page.getByRole('region',{name:'نص البرومبت وأدواته'});
  await panel.getByRole('button',{name:/^تخصيص بالمتغيرات/}).press('Enter');
  const issue=panel.getByRole('region',{name:'ما قدرنا نؤكّد قراءة كل المدخلات المحفوظة'});
  await expect(issue).toContainText('المدخلات المشتركة: بعض بيانات التخزين غير صالحة.');
  await expect(issue).toContainText('مدخلات هذا البرومبت الخاصة: بعض بيانات التخزين غير صالحة.');
  await expect(panel.getByLabel('اسم المشروع',{exact:true})).toHaveValue('');
  await expect(panel.getByLabel('الهوية البصرية وطابع الألوان',{exact:true})).toHaveValue('نمط معروف');
  const stored=()=>page.evaluate(keys=>keys.map(key=>localStorage.getItem(key)),[profile,localKey]);
  const before=await stored();
  await issue.getByRole('button',{name:'أعد قراءة المدخلات'}).press('Enter');
  await expect(issue).toBeVisible();
  expect(await stored()).toEqual(before);
  await page.goto('/prompts/prompt-02-generate-prd-after-grill-me');
  await panel.getByRole('button',{name:/^تخصيص بالمتغيرات/}).press('Enter');
  await expect(issue).toContainText('المدخلات المشتركة: بعض بيانات التخزين غير صالحة.');
  await expect(issue).not.toContainText('مدخلات هذا البرومبت الخاصة:');
  expect(await stored()).toEqual(before);
});
