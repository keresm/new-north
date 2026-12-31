package handlers

import (
	"encoding/json"
	"net/http"
	"regexp"
	"strings"

	"new-north-backend/models"
	"new-north-backend/store"
)

type UserHandler struct {
	Store *store.Store
}

var profileNicknamePattern = regexp.MustCompile(`^[a-z0-9._-]{3,30}$`)

func (h *UserHandler) ListUsers(w http.ResponseWriter, r *http.Request) {
	users := h.Store.GetUsers()
	writeJSON(w, http.StatusOK, users)
}

func (h *UserHandler) GetUser(w http.ResponseWriter, r *http.Request) {
	userID := r.PathValue("id")
	user := h.Store.GetUserByID(userID)
	if user == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
		return
	}
	writeJSON(w, http.StatusOK, user)
}

func (h *UserHandler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	userID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	targetID := r.PathValue("id")
	if targetID != userID {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "forbidden"})
		return
	}
	var input models.UpdateProfileInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	user := h.Store.GetUserByID(userID)
	if user == nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "not found"})
		return
	}
	if input.FullName != nil {
		name := strings.TrimSpace(*input.FullName)
		if name == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "full name is required"})
			return
		}
		user.FullName = name
	}
	if input.Nickname != nil {
		nickname := strings.ToLower(strings.TrimSpace(*input.Nickname))
		if !profileNicknamePattern.MatchString(nickname) {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid nickname"})
			return
		}
		if existing := h.Store.GetUserByNickname(nickname); existing != nil && existing.ID != userID {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "nickname already exists"})
			return
		}
		user.Nickname = nickname
	}
	if input.Bio != nil {
		user.Bio = *input.Bio
	}
	if input.Country != nil {
		user.Country = *input.Country
	}
	if input.City != nil {
		user.City = *input.City
	}
	if input.Occupation != nil {
		user.Occupation = *input.Occupation
	}
	if input.Company != nil {
		user.Company = *input.Company
	}
	if input.AboutClub != nil {
		user.AboutClub = *input.AboutClub
	}
	if input.ClubOffers != nil {
		user.ClubOffers = *input.ClubOffers
	}
	if input.GithubURL != nil {
		user.GithubURL = strings.TrimSpace(*input.GithubURL)
	}
	if input.Roles != nil {
		user.Roles = *input.Roles
	}
	if input.Hobbies != nil {
		user.Hobbies = *input.Hobbies
	}
	if input.Links != nil {
		user.Links = *input.Links
	}
	if input.ShowTelegram != nil {
		user.ShowTelegram = *input.ShowTelegram
	}
	if input.AvatarURL != nil {
		user.AvatarURL = *input.AvatarURL
	}
	if input.BannerURL != nil {
		user.BannerURL = *input.BannerURL
	}
	if input.TelegramHandle != nil {
		handle := strings.ToLower(strings.TrimPrefix(strings.TrimSpace(*input.TelegramHandle), "@"))
		if handle == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "telegram is required"})
			return
		}
		if existing := h.Store.GetUserByTelegramHandle(handle); existing != nil && existing.ID != userID {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "user already exists"})
			return
		}
		user.TelegramHandle = handle
	}
	if err := h.Store.SaveUser(user); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to save user"})
		return
	}
	writeJSON(w, http.StatusOK, user)
}

func (h *UserHandler) GetUserArticles(w http.ResponseWriter, r *http.Request) {
	authorID := r.PathValue("id")
	viewerID, _ := getUserID(r)
	limit, offset := pageParams(r)
	articles, hasMore := h.Store.GetArticlesForProfile(authorID, viewerID, limit, offset)
	if articles == nil {
		articles = []*models.Article{}
	}
	if err := h.Store.LoadArticleBookmarks(articles, viewerID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "unable to load bookmarks"})
		return
	}
	writeJSON(w, http.StatusOK, models.ArticlePage{Items: articles, HasMore: hasMore})
}

func (h *UserHandler) FollowUser(w http.ResponseWriter, r *http.Request) {
	followerID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	targetID := r.PathValue("id")
	if followerID == targetID {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "cannot follow yourself"})
		return
	}
	h.Store.FollowUser(followerID, targetID)
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

func (h *UserHandler) UnfollowUser(w http.ResponseWriter, r *http.Request) {
	followerID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	targetID := r.PathValue("id")
	h.Store.UnfollowUser(followerID, targetID)
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

func (h *UserHandler) IsFollowing(w http.ResponseWriter, r *http.Request) {
	followerID, ok := getUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}
	targetID := r.PathValue("id")
	isFollowing := h.Store.IsFollowingUser(followerID, targetID)
	writeJSON(w, http.StatusOK, map[string]bool{"following": isFollowing})
}

func (h *UserHandler) Leaderboard(w http.ResponseWriter, r *http.Request) {
	entries := h.Store.GetAuthorsLeaderboard()
	writeJSON(w, http.StatusOK, entries)
}

func (h *UserHandler) GetFollowing(w http.ResponseWriter, r *http.Request) {
	userID := r.PathValue("id")
	following := h.Store.GetFollowing(userID)
	writeJSON(w, http.StatusOK, following)
}

func (h *UserHandler) GetFollowers(w http.ResponseWriter, r *http.Request) {
	userID := r.PathValue("id")
	followers := h.Store.GetFollowers(userID)
	if followers == nil {
		followers = []string{}
	}
	writeJSON(w, http.StatusOK, followers)
}
