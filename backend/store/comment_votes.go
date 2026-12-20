package store

import (
	"context"

	"new-north-backend/models"
)

// LoadCommentVotes marks which comments the viewer has already upvoted.
// Aggregate counts are loaded together with comments in loadComments.
func (s *Store) LoadCommentVotes(articles []*models.Article, viewerID string) error {
	if len(articles) == 0 || viewerID == "" {
		for _, article := range articles {
			for i := range article.Comments {
				article.Comments[i].Voted = false
			}
		}
		return nil
	}
	byID := make(map[string]*models.Comment)
	ids := make([]string, 0)
	for _, article := range articles {
		for i := range article.Comments {
			comment := &article.Comments[i]
			comment.Voted = false
			byID[comment.ID] = comment
			ids = append(ids, comment.ID)
		}
	}
	if len(ids) == 0 {
		return nil
	}
	rows, err := s.db.Pool.Query(context.Background(),
		"SELECT comment_id FROM comment_votes WHERE comment_id = ANY($1) AND user_id = $2", ids, viewerID)
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return err
		}
		if comment, ok := byID[id]; ok {
			comment.Voted = true
		}
	}
	return rows.Err()
}

func (s *Store) ToggleCommentVote(articleID, commentID, userID string) *models.Article {
	ctx := context.Background()
	var exists int
	err := s.db.Pool.QueryRow(ctx,
		"SELECT 1 FROM comment_votes WHERE comment_id = $1 AND user_id = $2",
		commentID, userID).Scan(&exists)
	if err == nil {
		s.db.Pool.Exec(ctx, "DELETE FROM comment_votes WHERE comment_id = $1 AND user_id = $2",
			commentID, userID)
	} else {
		s.db.Pool.Exec(ctx,
			"INSERT INTO comment_votes (comment_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
			commentID, userID)
	}
	return s.GetArticleByID(articleID)
}
