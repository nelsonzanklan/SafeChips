"""Utilisateur courant lié à la requête HTTP en cours.

Le serveur traite chaque requête dans son propre thread (ThreadingHTTPServer).
On stocke donc l'utilisateur résolu depuis le token Bearer dans un thread-local,
ce qui évite de passer `user_id` à travers toute la couche service.
"""

import threading

_state = threading.local()


def set_current_user(user_id):
    _state.user_id = user_id


def get_current_user_id():
    """Id de l'utilisateur authentifié pour la requête, ou None (invité)."""
    return getattr(_state, "user_id", None)


def clear_current_user():
    _state.user_id = None
