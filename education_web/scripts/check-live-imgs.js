async function testCollegesAPI() {
  const res = await fetch('https://lightseagreen-deer-821963.hostingersite.com/api/public/colleges');
  const json = await res.json();
  const colleges = json.data?.data || json.data || [];
  console.log('Total colleges returned:', colleges.length);
  
  for (let i = 0; i < Math.min(10, colleges.length); i++) {
    const c = colleges[i];
    console.log(`\n[${i+1}] ${c.name}`);
    console.log('  bannerImage:', c.bannerImage);
    console.log('  logo:', c.logo);
    console.log('  images:', c.images);
    
    // Test bannerImage
    if (c.bannerImage) {
      try {
        const r = await fetch(c.bannerImage, { method: 'HEAD' });
        console.log('  bannerImage HTTP status:', r.status);
      } catch (e) {
        console.log('  bannerImage fetch error:', e.message);
      }
    } else {
      console.log('  bannerImage: MISSING / NULL in DB');
    }

    // Test logo
    if (c.logo) {
      try {
        const r = await fetch(c.logo, { method: 'HEAD' });
        console.log('  logo HTTP status:', r.status);
      } catch (e) {
        console.log('  logo fetch error:', e.message);
      }
    } else {
      console.log('  logo: MISSING / NULL in DB');
    }
  }
}

testCollegesAPI().catch(console.error);
