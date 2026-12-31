package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"new-north-backend/models"
	"new-north-backend/store"
)

type ArticleHandler struct {
	Store *store.Store
}

func (h *ArticleHandler) writeArticle(w http.ResponseWriter, r *http.Request, status int, article *models.Article) {
	if article == nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load article"})
		return
	}
	viewerID, _ := getUserID(r)
	if err := h.Store.LoadArticleBookmarks([]*models.Article{article}, viewerID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load bookmarks"})
		return
	}
	if err := h.Store.LoadCommentVotes([]*models.Article{article}, viewerID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load comment votes"})
		return
	}
	writeJSON(w, status, article)
}

func (h *ArticleHandler) ListFeed(w http.ResponseWriter, r *http.Request) {
	limit, offset := pageParams(r)
	articles, hasMore := h.Store.GetArticlesForPublicFeed(limit, offset)
	if articles == nil {
		articles = []*models.Article{}
	}
	viewerID, _ := getUserID(r)
	if err := h.Store.LoadArticleBookmarks(articles, viewerID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load bookmarks"})
		return
	}
	writeJSON(w, http.StatusOK, models.ArticlePage{Items: articles, HasMore: hasMore})
}

func (h *ArticleHandler) GetArticle(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	article := h.Store.GetArticleByID(id)
	if article == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
		return
	}
	userID, _ := getUserID(r)
	if !h.Store.CanViewArticle(userID, article) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "community_only"})
		return
	}
	h.Store.IncrementArticleViews(id)
	article.Views++
	h.writeArticle(w, r, http.StatusOK, article)
}

func (h *ArticleHandler) CreateArticle(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	var input models.CreateArticleInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	if input.Status == "draft" {
		input.Status = "draft"
	} else {
		input.Status = "published"
		if input.CommunityID != nil && *input.CommunityID != "" {
			community := h.Store.GetCommunityByID(*input.CommunityID)
			if community == nil {
				writeJSON(w, http.StatusNotFound, map[string]string{"error": "community not found"})
				return
			}
			isModerator := community.CreatorID == userID || containsString(community.AdminIDs, userID)
			if !isModerator {
				input.Status = "pending"
			}
		}
	}
	article := h.Store.CreateArticle(input, userID)
	h.writeArticle(w, r, http.StatusCreated, article)
}

func (h *ArticleHandler) UpdateArticle(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	id := r.PathValue("id")
	article := h.Store.GetArticleByID(id)
	if article == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
		return
	}
	if !h.Store.CanEditArticle(userID, article) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "forbidden"})
		return
	}
	var input models.UpdateArticleInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	if input.Status != nil {
		resolved := *input.Status
		switch resolved {
		case "draft":
			// Drafts stay private to the author until published.
		case "published":
			if article.CommunityID != nil && *article.CommunityID != "" {
				community := h.Store.GetCommunityByID(*article.CommunityID)
				if community != nil && community.CreatorID != userID && !containsString(community.AdminIDs, userID) {
					resolved = "pending"
				}
			}
		default:
			input.Status = nil
		}
		if input.Status != nil {
			input.Status = &resolved
		}
	}
	updated := h.Store.UpdateArticle(id, input)
	if updated == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
		return
	}
	h.writeArticle(w, r, http.StatusOK, updated)
}

func (h *ArticleHandler) DeleteArticle(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	id := r.PathValue("id")
	article := h.Store.GetArticleByID(id)
	if article == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
		return
	}
	if !h.Store.CanEditArticle(userID, article) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "forbidden"})
		return
	}
	h.Store.DeleteArticle(id)
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

func (h *ArticleHandler) ListByCommunity(w http.ResponseWriter, r *http.Request) {
	communityID := r.PathValue("id")
	viewerID, _ := getUserID(r)
	limit, offset := pageParams(r)
	articles, hasMore := h.Store.GetArticlesByCommunityID(communityID, viewerID, limit, offset)
	if articles == nil {
		articles = []*models.Article{}
	}
	if err := h.Store.LoadArticleBookmarks(articles, viewerID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load bookmarks"})
		return
	}
	writeJSON(w, http.StatusOK, models.ArticlePage{Items: articles, HasMore: hasMore})
}

func (h *ArticleHandler) AddComment(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	articleID := r.PathValue("id")
	article := h.Store.GetArticleByID(articleID)
	if article == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "article not found"})
		return
	}
	if !h.Store.CanViewArticle(userID, article) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "community_only"})
		return
	}
	var input models.AddCommentInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	var parentID *string
	if input.ParentID != nil && *input.ParentID != "" {
		found := false
		for _, existing := range article.Comments {
			if existing.ID == *input.ParentID {
				found = true
				break
			}
		}
		if !found {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "parent comment not found"})
			return
		}
		parentID = input.ParentID
	}
	comment := &models.Comment{
		ID:        models.NewID(),
		AuthorID:  userID,
		Text:      input.Text,
		CreatedAt: time.Now().UTC().Format(time.RFC3339),
		ParentID:  parentID,
	}
	updated := h.Store.AddComment(articleID, comment)
	if updated == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "article not found"})
		return
	}
	h.writeArticle(w, r, http.StatusCreated, updated)
}

func (h *ArticleHandler) ToggleReaction(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	articleID := r.PathValue("id")
	article := h.Store.GetArticleByID(articleID)
	if article == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "article not found"})
		return
	}
	if !h.Store.CanViewArticle(userID, article) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "community_only"})
		return
	}
	var input models.ToggleReactionInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	updated := h.Store.ToggleArticleReaction(articleID, userID, input.Emoji)
	if updated == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "article not found"})
		return
	}
	h.writeArticle(w, r, http.StatusOK, updated)
}

func (h *ArticleHandler) ListDrafts(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	articles := h.Store.GetDraftArticlesByAuthor(userID)
	if err := h.Store.LoadArticleBookmarks(articles, userID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load bookmarks"})
		return
	}
	writeJSON(w, http.StatusOK, models.ArticlePage{Items: articles, HasMore: false})
}

func (h *ArticleHandler) PendingByCommunity(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	communityID := r.PathValue("id")
	community := h.Store.GetCommunityByID(communityID)
	if community == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "community not found"})
		return
	}
	if community.CreatorID != userID && !containsString(community.AdminIDs, userID) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "forbidden"})
		return
	}
	articles := h.Store.GetPendingArticlesByCommunity(communityID)
	if err := h.Store.LoadArticleBookmarks(articles, userID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load bookmarks"})
		return
	}
	writeJSON(w, http.StatusOK, models.ArticlePage{Items: articles, HasMore: false})
}

func (h *ArticleHandler) ModerateArticle(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	articleID := r.PathValue("id")
	var input models.ModerateArticleInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	updated, code := h.Store.ModerateArticle(articleID, userID, input.Status)
	if updated == nil {
		status := http.StatusBadRequest
		if code == "not_found" {
			status = http.StatusNotFound
		} else if code == "forbidden" {
			status = http.StatusForbidden
		}
		writeJSON(w, status, map[string]string{"error": code})
		return
	}
	h.writeArticle(w, r, http.StatusOK, updated)
}

func containsString(slice []string, item string) bool {
	for _, value := range slice {
		if value == item {
			return true
		}
	}
	return false
}

func (h *ArticleHandler) ToggleCommentVote(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	articleID := r.PathValue("id")
	commentID := r.PathValue("commentId")
	article := h.Store.GetArticleByID(articleID)
	if article == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "article not found"})
		return
	}
	if !h.Store.CanViewArticle(userID, article) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "community_only"})
		return
	}
	found := false
	for _, comment := range article.Comments {
		if comment.ID == commentID {
			found = true
			break
		}
	}
	if !found {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "comment not found"})
		return
	}
	updated := h.Store.ToggleCommentVote(articleID, commentID, userID)
	if updated == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "article not found"})
		return
	}
	h.writeArticle(w, r, http.StatusOK, updated)
}

func (h *ArticleHandler) SetBookmark(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	article := h.Store.GetArticleByID(r.PathValue("id"))
	if article == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "article not found"})
		return
	}
	if !h.Store.CanViewArticle(userID, article) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "community_only"})
		return
	}
	if err := h.Store.SetArticleBookmark(article.ID, userID, r.Method == http.MethodPut); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to save bookmark"})
		return
	}
	if err := h.Store.LoadArticleBookmarks([]*models.Article{article}, userID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load bookmarks"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"bookmarked":     article.Bookmarked,
		"bookmarksCount": article.BookmarksCount,
	})
}
