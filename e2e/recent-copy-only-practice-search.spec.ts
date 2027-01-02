import {expect,test} from '@playwright/test';

const cases=[
  ['async_task_scope_lab.py','/learn/python-backend-foundation#python-async-task-scope-proof'],
  ['fastapi_alias_contract_lab.py','/learn/fastapi-backend#fastapi-alias-contract-proof'],
  ['union_event_identity_lab.py','/learn/database-performance-engineering#db-union-event-identity-proof'],
  ['handoff_npm_lock_lab.py','/learn/project-handoff-package#handoff-npm-lock-proof'],
  ['mock_lookup_contract_lab.py','/learn/full-stack-journey-testing#test-mock-lookup-contract-proof'],
  ['postgres_identity_gap_lab.mjs','/learn/postgresql-database-setup#postgres-identity-gap-proof'],
  ['multipart_contract_lab.mjs','/learn/backend-architecture-api-contracts#api-multipart-proof'],
  ['task_context_lab.py','/learn/python-backend-foundation#python-task-context-proof'],
  ['wal_snapshot_lab.py','/learn/services-selectors#services-wal-snapshot-proof'],
  ['stash_scope_lab.py','/learn/github-docs-collaboration#github-stash-scope-proof'],
  ['cherry_pick_history_lab.py','/learn/github-docs-collaboration#github-cherry-pick-history-proof'],
  ['postgres_update_join_lab.mjs','/learn/services-selectors#postgres-update-join-proof'],
  ['fastapi_lifespan_lab.py','/learn/fastapi-backend#fastapi-lifespan-proof'],
  ['state_union_lab.ts','/learn/typescript-types#ts-state-union-proof'],
  ['agent_stop_effect_lab.py','/learn/ai-coding-agent#agent-stop-effect-proof'],
  ['agent_read_evidence_lab.py','/learn/ai-coding-agent#agent-read-revision-proof'],
  ['mcp_rpc_correlation_lab.py','/learn/mcp-protocol#mcp-rpc-correlation-proof'],
] as const;

for(const [filename,target] of cases){
  test('new copy-only filename resolves to exact authored heading on all four search surfaces: '+filename,async({page})=>{
    await page.setViewportSize({width:320,height:820});
    let downloads=0;
    page.on('download',()=>downloads++);
    for(const [url,label,selector] of [
      ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
      ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
    ] as const){
      await page.goto(url);
      const search=page.getByRole('search',{name:label});
      const field=search.getByRole('searchbox');
      await field.fill(filename);
      const link=search.locator(selector);
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href',target);
      await expect(link).not.toHaveAttribute('download');
      await field.press('Enter');
      await expect(link).toBeFocused();
      await link.press('Enter');
      await expect(page).toHaveURL(target);
      await expect(page.locator('#'+target.split('#')[1])).toBeFocused();
      await page.goBack();
      await expect(field).toHaveValue(filename);
      await expect(link).toBeFocused();
    }
    await page.goto('/');
    const toggle=page.getByRole('button',{name:'البحث',exact:true});
    await expect(toggle).toBeEnabled();
    await toggle.press('Enter');
    const homeField=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
    await homeField.fill(filename);
    const homeResult=page.getByRole('group',{name:'المواضيع',exact:true}).locator('a[href="'+target+'"]');
    await expect(homeResult).toHaveCount(1);
    await expect(homeResult).toHaveAccessibleDescription(/مش ملفات تنزيل/);
    await homeResult.press('Enter');
    await expect(page).toHaveURL(target);
    await expect(page.locator('#'+target.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(homeResult).toBeFocused();
    if(!await homeField.isVisible())await toggle.press('Enter');
    await expect(homeField).toHaveValue(filename);

    const unknown='/learn/missing-copy-only-fixture';
    expect((await page.goto(unknown))?.status()).toBe(404);
    const recovery=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
    await recovery.fill(filename);
    const recoveryLink=page.getByRole('list',{name:'أمثلة الكود المطابقة'}).getByRole('link');
    await expect(recoveryLink).toHaveCount(1);
    await expect(recoveryLink).toHaveAttribute('href',target);
    await expect(recoveryLink).not.toHaveAttribute('download');
    await recovery.press('Enter');
    await expect(recoveryLink).toBeFocused();
    await recoveryLink.press('Enter');
    await expect(page).toHaveURL(target);
    await expect(page.locator('#'+target.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(recovery).toHaveValue(filename);
    await expect(recoveryLink).toBeFocused();
    expect(downloads).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
