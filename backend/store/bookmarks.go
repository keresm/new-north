package store

import (
	"context"

	"new-north-backend/models"
)

// LoadArticleBookmarks adds aggregate counts and only the current viewer's state.
// Callers must filter articles through CanViewArticle or the visibility SQL first.
func (s *Store) LoadArticleBookmarks(articles []*models.Article, viewerID string) error {
	if len(articles) == 0 {
		return nil
	}
	ids := make([]string, 0, len(articles))
	byID := make(map[string]*models.Article, len(articles))
	for _, article := range articles {
		article.BookmarksCount = 0
		article.Bookmarked = false
		ids = append(ids, article.ID)
		byID[article.ID] = article
	}
	rows, err := s.db.Pool.Query(context.Background(),
		`SELECT article_id, COUNT(*)::int, bool_or(user_id = $2)
		 FROM article_bookmarks WHERE article_id = ANY($1) GROUP BY article_id`, ids, viewerID)
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var id string
		var count int
		var bookmarked bool
		if err := rows.Scan(&id, &count, &bookmarked); err != nil {
			return err
		}
		byID[id].BookmarksCount = count
		byID[id].Bookmarked = bookmarked
	}
	return rows.Err()
}

func (s *Store) SetArticleBookmark(articleID, userID string, saved bool) error {
	ctx := context.Background()
	if saved {
		_, err := s.db.Pool.Exec(ctx,
			`INSERT INTO article_bookmarks (article_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
			articleID, userID)
		return err
	}
	_, err := s.db.Pool.Exec(ctx,
		`DELETE FROM article_bookmarks WHERE article_id = $1 AND user_id = $2`, articleID, userID)
	return err
}
