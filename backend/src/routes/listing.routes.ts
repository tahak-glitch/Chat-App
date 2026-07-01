import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import {
  listCategoriesHandler,
  listListingsHandler,
  getListingHandler,
  createListingHandler,
  updateListingHandler,
  deleteListingHandler,
  myListingsHandler,
  bookmarkedListingsHandler,
  toggleBookmarkHandler,
  toggleLikeHandler,
  reportListingHandler,
  contactSellerHandler,
  markSoldHandler,
} from '../controllers/listing.controller';

const router = Router();

router.get('/categories', authenticate, listCategoriesHandler);

router.use(authenticate);

router.get('/', listListingsHandler);
router.get('/mine', myListingsHandler);
router.get('/bookmarks', bookmarkedListingsHandler);
router.post('/', createListingHandler);
router.get('/:listingId', getListingHandler);
router.patch('/:listingId', updateListingHandler);
router.delete('/:listingId', deleteListingHandler);
router.post('/:listingId/bookmark', toggleBookmarkHandler);
router.post('/:listingId/like', toggleLikeHandler);
router.post('/:listingId/report', reportListingHandler);
router.post('/:listingId/contact', contactSellerHandler);
router.post('/:listingId/sold', markSoldHandler);

export default router;
