const mongoose = require('mongoose');

async function check() {
  await mongoose.connect('mongodb://127.0.0.1:27017/college_launcher');
  const College = mongoose.model('College', new mongoose.Schema({}, { strict: false }));
  
  const upes = await College.findOne({ slug: 'upes-dehradun' });
  console.log('UPES Dehradun in DB:', {
    name: upes?.name,
    slug: upes?.slug,
    website: upes?.website,
    email: upes?.email,
    phone: upes?.phone,
    bannerImage: upes?.bannerImage,
    logo: upes?.logo
  });

  const count = await College.countDocuments({ isDeleted: false });
  console.log('Total active colleges in DB:', count);

  process.exit(0);
}

check().catch(err => {
  console.error(err);
  process.exit(1);
});
