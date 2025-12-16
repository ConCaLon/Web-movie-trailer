const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { fetchMovie } = require('./services/externalApi');

const prisma = new PrismaClient();

const popularMovieIds = [
  278, 238, 240, 424, 19404, 129, 155, 497, 680, 13,
  550, 122, 27205, 389, 769, 11216, 637, 539, 629, 567,
];

async function main() {
  console.log('🎬 Bắt đầu seed dữ liệu từ TMDB...\n');

  console.log('👤 Đang tạo users...');
  const pw = await bcrypt.hash('password123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin',
      passwordHash: pw,
      role: 'ADMIN',
    },
  });

  const user1 = await prisma.user.upsert({
    where: { email: 'user1@example.com' },
    update: {},
    create: {
      email: 'user1@example.com',
      name: 'John Doe',
      passwordHash: pw,
      role: 'USER',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@example.com' },
    update: {},
    create: {
      email: 'user2@example.com',
      name: 'Jane Smith',
      passwordHash: pw,
      role: 'USER',
    },
  });

  console.log('✅ Đã tạo 3 users\n');

  console.log('🎥 Đang fetch phim từ TMDB API...');
  const movies = [];
  let successCount = 0;
  let errorCount = 0;

  for (const tmdbId of popularMovieIds) {
    try {
      console.log(`   Fetching movie ${tmdbId}...`);
      const data = await fetchMovie(tmdbId);
      
      const movie = await prisma.movie.upsert({
        where: { tmdbId },
        update: {
          title: data.title,
          overview: data.overview,
          tagline: data.tagline,
          posterPath: data.posterPath,
          releaseDate: data.releaseDate,
          runtime: data.runtime,
          rawData: JSON.stringify(data.raw),
          lastFetchedAt: new Date(),
        },
        create: {
          tmdbId: data.tmdbId,
          title: data.title,
          overview: data.overview,
          tagline: data.tagline,
          posterPath: data.posterPath,
          releaseDate: data.releaseDate,
          runtime: data.runtime,
          rawData: JSON.stringify(data.raw),
          lastFetchedAt: new Date(),
        },
      });

      movies.push(movie);
      successCount++;
      console.log(`   ✅ ${data.title}`);
      
      await new Promise(resolve => setTimeout(resolve, 300));
    } catch (error) {
      errorCount++;
      console.log(`   ❌ Lỗi khi fetch movie ${tmdbId}: ${error.message}`);
    }
  }

  console.log(`\n✅ Đã lưu ${successCount} phim`);
  if (errorCount > 0) {
    console.log(`⚠️  ${errorCount} phim bị lỗi\n`);
  }

  if (movies.length === 0) {
    console.log('❌ Không có phim nào để tạo favorites/reviews');
    return;
  }

  console.log('⭐ Đang tạo favorites...');
  const favoriteData = [];
  
  for (let i = 0; i < Math.min(5, movies.length); i++) {
    favoriteData.push({ userId: admin.id, movieId: movies[i].id });
  }
  
  const shuffled1 = [...movies].sort(() => 0.5 - Math.random());
  for (let i = 0; i < Math.min(7, shuffled1.length); i++) {
    favoriteData.push({ userId: user1.id, movieId: shuffled1[i].id });
  }
  
  const shuffled2 = [...movies].sort(() => 0.5 - Math.random());
  for (let i = 0; i < Math.min(6, shuffled2.length); i++) {
    favoriteData.push({ userId: user2.id, movieId: shuffled2[i].id });
  }

  if (favoriteData.length > 0) {
    await prisma.favorite.createMany({
      data: favoriteData,
    });
    console.log(`✅ Đã tạo ${favoriteData.length} favorites\n`);
  }

  console.log('💬 Đang tạo reviews...');
  const reviewComments = [
    'Phim hay tuyệt vời! Đáng xem nhiều lần.',
    'Kiệt tác điện ảnh! Must watch!',
    'Cốt truyện hấp dẫn, diễn xuất xuất sắc.',
    'Một trong những bộ phim hay nhất mọi thời đại.',
    'Rất cảm động và ý nghĩa.',
    'Phim hay nhưng hơi dài.',
    'Xem mãi không chán!',
    'Đạo diễn tài ba, dàn diễn viên đỉnh cao.',
  ];

  const reviewData = [];
  
  const reviewMovies1 = [...movies].sort(() => 0.5 - Math.random()).slice(0, 5);
  for (const movie of reviewMovies1) {
    reviewData.push({
      userId: user1.id,
      movieId: movie.id,
      rating: Math.floor(Math.random() * 3) + 3,
      comment: reviewComments[Math.floor(Math.random() * reviewComments.length)],
    });
  }

  const reviewMovies2 = [...movies].sort(() => 0.5 - Math.random()).slice(0, 4);
  for (const movie of reviewMovies2) {
    reviewData.push({
      userId: user2.id,
      movieId: movie.id,
      rating: Math.floor(Math.random() * 3) + 3,
      comment: reviewComments[Math.floor(Math.random() * reviewComments.length)],
    });
  }

  if (reviewData.length > 0) {
    await prisma.review.createMany({
      data: reviewData,
    });
    console.log(`✅ Đã tạo ${reviewData.length} reviews\n`);
  }

  console.log('═══════════════════════════════════════');
  console.log('✅ SEED HOÀN TẤT!');
  console.log('═══════════════════════════════════════');
  console.log('📊 Thống kê:');
  console.log(`   - Users: 3`);
  console.log(`   - Movies: ${successCount} (từ TMDB API)`);
  console.log(`   - Favorites: ${favoriteData.length}`);
  console.log(`   - Reviews: ${reviewData.length}`);
  console.log('');
  console.log('🔑 Thông tin đăng nhập:');
  console.log('   Admin:  admin@example.com / password123');
  console.log('   User 1: user1@example.com / password123');
  console.log('   User 2: user2@example.com / password123');
  console.log('═══════════════════════════════════════\n');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });